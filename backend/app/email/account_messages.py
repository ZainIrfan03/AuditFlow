from app.core.config import get_settings
from app.email.sender import send_email


def _page(path: str, token: str = "") -> str:
    # The token is in the fragment, which browsers never send to servers or other sites.
    return f"{get_settings().app_url}{path}{f'#token={token}' if token else ''}"


def send_registration_link(email: str, token: str) -> None:
    send_email(email, "Confirm your AuditFlow workspace", (
        "Confirm your email address to create your AuditFlow workspace:\n\n"
        f"{_page('/register/confirm', token)}\n\n"
        "The link works for 24 hours. If you did not ask for this, ignore this email and no account is created.\n"
    ))


def send_existing_account_notice(email: str) -> None:
    send_email(email, "You already have an AuditFlow account", (
        "Someone tried to create an AuditFlow workspace with this email address, but you already have an account.\n\n"
        f"Sign in or reset your password here: {_page('/login')}\n\n"
        "If this was not you, no action is needed.\n"
    ))


def send_password_reset_link(email: str, token: str) -> None:
    send_email(email, "Reset your AuditFlow password", (
        "Choose a new password for your AuditFlow account:\n\n"
        f"{_page('/reset-password', token)}\n\n"
        "The link works once, for 30 minutes. If you did not ask for this, ignore this email.\n"
    ))
