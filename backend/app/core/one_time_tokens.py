import hashlib
import json
import secrets
from typing import Any

from redis import Redis


def _key(purpose: str, token: str) -> str:
    # Only a hash is stored, so reading Redis does not reveal a working link.
    return f"{purpose}:{hashlib.sha256(token.encode()).hexdigest()}"


def create_token(redis: Redis, purpose: str, values: dict[str, Any], lifetime_seconds: int) -> str:
    token = secrets.token_urlsafe(32)
    redis.set(_key(purpose, token), json.dumps(values), ex=lifetime_seconds)
    return token


def read_token(redis: Redis, purpose: str, token: str) -> dict[str, Any] | None:
    saved = redis.get(_key(purpose, token))
    return json.loads(saved) if saved else None


def delete_token(redis: Redis, purpose: str, token: str) -> None:
    redis.delete(_key(purpose, token))
