"""Public sign-up and password recovery.

Both answer the same way for known and unknown emails, so they do not reveal who has an account.
"""

import hashlib
import uuid

from fastapi import BackgroundTasks
from redis import Redis
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.auth.passwords import hash_password
from app.auth.schemas import RegistrationRequest
from app.auth.sessions import end_user_sessions
from app.core.one_time_tokens import create_token, delete_token, read_token
from app.email.account_messages import send_existing_account_notice, send_password_reset_link, send_registration_link
from app.models import AgencyUser
from app.workspaces.service import create_workspace

REGISTRATION = "registration"
PASSWORD_RESET = "password-reset"
REGISTRATION_SECONDS = 24 * 60 * 60
PASSWORD_RESET_SECONDS = 30 * 60


class LinkNotValid(Exception):
    pass


def find_user(database: Session, email: str) -> AgencyUser | None:
    return database.scalar(select(AgencyUser).where(AgencyUser.email == email))


def request_registration(database: Session, redis: Redis, tasks: BackgroundTasks, values: RegistrationRequest) -> None:
    email = values.email.lower()
    password_hash = hash_password(values.password)  # always hashed, so response time stays the same
    if find_user(database, email):
        tasks.add_task(send_existing_account_notice, email)
        return
    # Nothing is saved in the database until the email address is confirmed.
    token = create_token(redis, REGISTRATION, {
        "email": email, "full_name": values.full_name, "workspace_name": values.workspace_name, "password_hash": password_hash,
    }, REGISTRATION_SECONDS)
    tasks.add_task(send_registration_link, email, token)


def confirm_registration(database: Session, redis: Redis, token: str) -> None:
    values = read_token(redis, REGISTRATION, token)
    if not values:
        raise LinkNotValid
    workspace = create_workspace(database, values["workspace_name"], values["email"])
    database.add(AgencyUser(
        workspace_id=workspace.id, email=values["email"], full_name=values["full_name"], password_hash=values["password_hash"],
    ))
    try:
        database.commit()
    except IntegrityError as error:  # another link for this email was used first
        raise LinkNotValid from error
    delete_token(redis, REGISTRATION, token)


def request_password_reset(database: Session, redis: Redis, tasks: BackgroundTasks, email: str) -> None:
    user = find_user(database, email)
    if user and user.is_active:
        token = create_token(redis, PASSWORD_RESET, {"user_id": str(user.id), "password": _fingerprint(user)}, PASSWORD_RESET_SECONDS)
        tasks.add_task(send_password_reset_link, email, token)


def reset_password(database: Session, redis: Redis, token: str, new_password: str) -> None:
    values = read_token(redis, PASSWORD_RESET, token)
    user = database.get(AgencyUser, uuid.UUID(values["user_id"]), with_for_update=True) if values else None
    # Changing the password also cancels every older link, because the fingerprint changes.
    if not values or not user or not user.is_active or values["password"] != _fingerprint(user):
        raise LinkNotValid
    user.password_hash = hash_password(new_password)
    database.commit()
    delete_token(redis, PASSWORD_RESET, token)
    end_user_sessions(redis, user.id)


def _fingerprint(user: AgencyUser) -> str:
    return hashlib.sha256(user.password_hash.encode()).hexdigest()
