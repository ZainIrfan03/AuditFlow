import logging
import smtplib
import ssl
import uuid
from email.message import EmailMessage
from pathlib import Path
from typing import Protocol

from app.core.config import get_settings

logger = logging.getLogger("auditflow.email")


class EmailSender(Protocol):
    def send(self, message: EmailMessage) -> None: ...


class FileSender:
    """Development only: saves each email as a file instead of sending it."""

    def __init__(self, folder: Path):
        self._folder = folder

    def send(self, message: EmailMessage) -> None:
        self._folder.mkdir(parents=True, exist_ok=True)
        (self._folder / f"{uuid.uuid4().hex}.txt").write_text(
            f"To: {message['To']}\nSubject: {message['Subject']}\n\n{message.get_content()}", encoding="utf-8",
        )


class SmtpSender:
    def send(self, message: EmailMessage) -> None:
        settings = get_settings()
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
            server.starttls(context=ssl.create_default_context())
            if settings.smtp_username:
                server.login(settings.smtp_username, settings.smtp_password)
            server.send_message(message)


def get_email_sender() -> EmailSender:
    settings = get_settings()
    return FileSender(Path(settings.email_folder)) if settings.email_mode == "file" else SmtpSender()


def send_email(recipient: str, subject: str, text: str) -> None:
    """Runs after the response is sent, so a failure is logged instead of raised."""
    message = EmailMessage()
    message["From"] = get_settings().email_from
    message["To"] = recipient
    message["Subject"] = subject
    message.set_content(text)
    try:
        get_email_sender().send(message)
    except (OSError, smtplib.SMTPException) as error:
        logger.error("Email %r was not accepted: %s", subject, type(error).__name__)
