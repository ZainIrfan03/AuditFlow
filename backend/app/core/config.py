from functools import lru_cache
from typing import Literal, Self

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str
    redis_url: str
    allowed_origins: list[str] = []
    cookie_secure: bool = True

    session_idle_seconds: int = 30 * 60
    session_absolute_seconds: int = 8 * 60 * 60
    login_max_failures: int = 5
    login_lock_seconds: int = 15 * 60
    dns_timeout_seconds: float = 5
    maximum_request_bytes: int = 4 * 1024 * 1024

    audit_user_agent: str = "AuditFlow-Audit-Bot/1.0"
    audit_workers: int = 3
    audit_time_limit_seconds: int = 5 * 60
    # Empty uses the first installed one of Chrome, Edge, and Playwright's Chromium.
    audit_browser: Literal["", "chrome", "msedge", "chromium"] = ""
    # Places API (New) and PageSpeed Insights. Without it, the checks that need them are "not checked".
    google_api_key: str = ""
    # Places is billed after a free monthly amount. This stops the lookups of one day.
    google_places_daily_limit: int = 30

    app_url: str = "http://localhost:5173"
    email_mode: Literal["smtp", "file"] = "smtp"
    email_from: str = "AuditFlow <no-reply@localhost>"
    email_folder: str = ".data/emails"
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_username: str = ""
    smtp_password: str = ""

    @model_validator(mode="after")
    def require_smtp_host(self) -> Self:
        if self.email_mode == "smtp" and not self.smtp_host:
            raise ValueError("Set SMTP_HOST, or EMAIL_MODE=file for development.")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
