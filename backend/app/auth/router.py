import hashlib

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, Response
from redis import Redis
from sqlalchemy import select

from app.auth import account_service
from app.auth.dependencies import SESSION_COOKIE, CurrentUser, Database, RedisClient
from app.auth.passwords import dummy_hash, hash_password, verify_password
from app.auth.rate_limit import LoginLimiter
from app.auth.schemas import (
    AgencyUserResponse, ChangePasswordRequest, ConfirmPasswordResetRequest, ConfirmRegistrationRequest, LoginRequest, PasswordResetRequest,
    RegistrationRequest, SessionResponse,
)
from app.auth.sessions import create_session, delete_session, end_user_sessions
from app.core.config import get_settings
from app.core.rate_limit import allow_request
from app.models import AgencyUser

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

TOO_MANY_ATTEMPTS = "Too many failed attempts. Try again in 15 minutes."


@router.post("/login")
def log_in(credentials: LoginRequest, request: Request, response: Response, database: Database, redis: RedisClient) -> SessionResponse:
    settings = get_settings()
    limiter = LoginLimiter(redis, credentials.email, request.client.host if request.client else "unknown")
    if not limiter.allow_attempt():
        raise HTTPException(429, TOO_MANY_ATTEMPTS, headers={"Retry-After": str(settings.login_lock_seconds)})

    user = database.scalar(select(AgencyUser).where(AgencyUser.email == credentials.email))
    is_valid = verify_password(user.password_hash if user else dummy_hash(), credentials.password)
    if not user or not is_valid or not user.is_active:
        raise HTTPException(401, "The email or password is incorrect.")

    limiter.clear()
    token, session = create_session(redis, user.id)
    response.set_cookie(
        SESSION_COOKIE, token, max_age=settings.session_absolute_seconds,
        httponly=True, secure=settings.cookie_secure, samesite="lax", path="/",
    )
    return SessionResponse(user=AgencyUserResponse.model_validate(user), csrf_token=session.csrf_token)


@router.get("/me")
def read_current_session(current: CurrentUser) -> SessionResponse:
    return SessionResponse(user=AgencyUserResponse.model_validate(current.user), csrf_token=current.session.csrf_token)


@router.post("/logout", status_code=204)
def log_out(current: CurrentUser, response: Response, redis: RedisClient) -> None:
    delete_session(redis, current.token, current.user.id)
    response.delete_cookie(SESSION_COOKIE, httponly=True, secure=get_settings().cookie_secure, samesite="lax", path="/")


@router.post("/password", status_code=204)
def change_password(passwords: ChangePasswordRequest, request: Request, current: CurrentUser, database: Database, redis: RedisClient) -> None:
    limiter = LoginLimiter(redis, current.user.email, request.client.host if request.client else "unknown")
    if not limiter.allow_attempt():
        raise HTTPException(429, TOO_MANY_ATTEMPTS)
    if not verify_password(current.user.password_hash, passwords.current_password):
        raise HTTPException(400, "Your current password is incorrect.")
    limiter.clear()
    if passwords.new_password == passwords.current_password:
        raise HTTPException(400, "Choose a password that is different from your current one.")
    current.user.password_hash = hash_password(passwords.new_password)
    database.commit()
    end_user_sessions(redis, current.user.id, except_token=current.token)


@router.post("/register", status_code=202)
def register(values: RegistrationRequest, request: Request, tasks: BackgroundTasks, database: Database, redis: RedisClient) -> None:
    limit_account_emails(redis, request, values.email.lower())
    account_service.request_registration(database, redis, tasks, values)


@router.post("/register/confirm", status_code=204)
def confirm_registration(values: ConfirmRegistrationRequest, database: Database, redis: RedisClient) -> None:
    account_service.confirm_registration(database, redis, values.token)


@router.post("/password-reset", status_code=202)
def request_password_reset(values: PasswordResetRequest, request: Request, tasks: BackgroundTasks, database: Database, redis: RedisClient) -> None:
    limit_account_emails(redis, request, values.email)
    account_service.request_password_reset(database, redis, tasks, values.email)


@router.post("/password-reset/confirm", status_code=204)
def confirm_password_reset(values: ConfirmPasswordResetRequest, database: Database, redis: RedisClient) -> None:
    account_service.reset_password(database, redis, values.token, values.new_password)


def limit_account_emails(redis: Redis, request: Request, email: str) -> None:
    """Stops these public forms from flooding someone's inbox."""
    ip_address = request.client.host if request.client else "unknown"
    account = hashlib.sha256(email.encode()).hexdigest()
    if not allow_request(redis, f"account-email-ip:{ip_address}", 20, 3600) or not allow_request(redis, f"account-email:{account}", 5, 3600):
        raise HTTPException(429, "Too many requests. Try again in an hour.")
