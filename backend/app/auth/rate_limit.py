import hashlib

from redis import Redis

from app.core.config import get_settings


class LoginLimiter:
    """Locks an account and an IP address for 15 minutes after 5 failures in a row (FR-01).

    Each attempt is counted before the password is checked, so parallel requests
    cannot get extra guesses. A successful login clears the counters.
    """

    def __init__(self, redis: Redis, email: str, ip_address: str):
        account = hashlib.sha256(email.encode()).hexdigest()
        self._redis = redis
        self._keys = (f"login-failures:account:{account}", f"login-failures:ip:{ip_address}")

    def allow_attempt(self) -> bool:
        settings = get_settings()
        is_allowed = True
        for key in self._keys:
            attempts = self._redis.incr(key)
            if attempts <= settings.login_max_failures:
                self._redis.expire(key, settings.login_lock_seconds)
            else:
                is_allowed = False
        return is_allowed

    def clear(self) -> None:
        self._redis.delete(*self._keys)
