import secrets
from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Header, HTTPException, Request
from redis import Redis
from sqlalchemy.orm import Session

from app.auth.sessions import AgencySession, read_session
from app.core.database import get_db
from app.core.middleware import SAFE_METHODS
from app.core.redis_client import get_redis
from app.models import AgencyUser

SESSION_COOKIE = "auditflow_session"

Database = Annotated[Session, Depends(get_db)]
RedisClient = Annotated[Redis, Depends(get_redis)]


@dataclass(frozen=True)
class SignedInUser:
    user: AgencyUser
    session: AgencySession
    token: str


def require_agency_user(
    request: Request, database: Database, redis: RedisClient, x_csrf_token: Annotated[str, Header()] = "",
) -> SignedInUser:
    token = request.cookies.get(SESSION_COOKIE, "")
    session = read_session(redis, token) if token else None
    user = database.get(AgencyUser, session.user_id) if session else None
    if not session or not user or not user.is_active:
        raise HTTPException(401, "Sign in to continue.")
    if request.method not in SAFE_METHODS and not secrets.compare_digest(x_csrf_token.encode(), session.csrf_token.encode()):
        raise HTTPException(403, "Your session could not be verified. Refresh the page and try again.")
    return SignedInUser(user=user, session=session, token=token)


CurrentUser = Annotated[SignedInUser, Depends(require_agency_user)]
