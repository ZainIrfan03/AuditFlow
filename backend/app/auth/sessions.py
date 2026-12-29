import hashlib
import secrets
import time
import uuid
from dataclasses import dataclass

from redis import Redis

from app.core.config import get_settings


@dataclass(frozen=True)
class AgencySession:
    user_id: uuid.UUID
    csrf_token: str


def _session_key(token: str) -> str:
    # Only a hash is stored, so reading Redis does not give anyone a usable cookie.
    return f"session:{hashlib.sha256(token.encode()).hexdigest()}"


def _user_key(user_id: uuid.UUID) -> str:
    return f"user-sessions:{user_id}"


def create_session(redis: Redis, user_id: uuid.UUID) -> tuple[str, AgencySession]:
    settings = get_settings()
    token = secrets.token_urlsafe(32)
    session = AgencySession(user_id=user_id, csrf_token=secrets.token_urlsafe(32))
    key = _session_key(token)
    with redis.pipeline() as pipeline:
        pipeline.hset(key, mapping={
            "user_id": str(user_id), "csrf_token": session.csrf_token,
            "expires_at": int(time.time()) + settings.session_absolute_seconds,
        })
        pipeline.expire(key, settings.session_idle_seconds)
        pipeline.sadd(_user_key(user_id), key)
        pipeline.expire(_user_key(user_id), settings.session_absolute_seconds)
        pipeline.execute()
    return token, session


def read_session(redis: Redis, token: str) -> AgencySession | None:
    """Return the session and restart its idle timer, never past the absolute limit."""
    key = _session_key(token)
    values = redis.hgetall(key)
    if not values:
        return None
    remaining_seconds = int(values["expires_at"]) - int(time.time())
    if remaining_seconds <= 0:
        redis.delete(key)
        return None
    redis.expire(key, min(get_settings().session_idle_seconds, remaining_seconds))
    return AgencySession(user_id=uuid.UUID(values["user_id"]), csrf_token=values["csrf_token"])


def delete_session(redis: Redis, token: str, user_id: uuid.UUID) -> None:
    key = _session_key(token)
    redis.delete(key)
    redis.srem(_user_key(user_id), key)


def end_user_sessions(redis: Redis, user_id: uuid.UUID, except_token: str | None = None) -> None:
    kept_key = _session_key(except_token) if except_token else None
    ended_keys = [key for key in redis.smembers(_user_key(user_id)) if key != kept_key]
    if ended_keys:
        redis.delete(*ended_keys)
        redis.srem(_user_key(user_id), *ended_keys)
