from functools import lru_cache

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

MINIMUM_PASSWORD_LENGTH = 12
MAXIMUM_PASSWORD_LENGTH = 128

_hasher = PasswordHasher()  # Argon2id by default


def validate_new_password(password: str) -> str:
    if len(password) < MINIMUM_PASSWORD_LENGTH:
        raise ValueError(f"Use at least {MINIMUM_PASSWORD_LENGTH} characters for your password.")
    if len(password) > MAXIMUM_PASSWORD_LENGTH:
        raise ValueError(f"Use no more than {MAXIMUM_PASSWORD_LENGTH} characters.")
    if not password.strip():
        raise ValueError("Your password cannot contain only spaces.")
    return password


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


@lru_cache
def dummy_hash() -> str:
    """Checked for unknown emails, so response time does not reveal which accounts exist."""
    return hash_password("not a real account")
