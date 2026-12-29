import base64
import binascii
import re
import uuid
from typing import Annotated, Literal
from urllib.parse import urlsplit
from zoneinfo import available_timezones

from pydantic import AfterValidator, EmailStr, Field, StringConstraints

from app.core.schemas import ApiModel, text
from app.core.url_validator import normalize_url

MAXIMUM_LOGO_BYTES = 2 * 1024 * 1024
LOGO_PATTERN = re.compile(r"data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})")

AuditScope = Literal["all", "technical", "local", "optimization"]


def validate_logo(value: str) -> str:
    if not value:
        return value
    match = LOGO_PATTERN.fullmatch(value)
    try:
        content = base64.b64decode(match[2], validate=True) if match else b""
    except binascii.Error:
        content = b""
    signatures = {
        "png": content.startswith(b"\x89PNG\r\n\x1a\n"),
        "jpeg": content.startswith(b"\xff\xd8\xff"),
        "webp": content.startswith(b"RIFF") and content[8:12] == b"WEBP",
    }
    if not match or not signatures[match[1]]:
        raise ValueError("Use a PNG, JPEG, or WebP logo.")
    if len(content) > MAXIMUM_LOGO_BYTES:
        raise ValueError("Use a logo smaller than 2 MB.")
    return value


def validate_booking_url(value: str) -> str:
    if value:
        parts = urlsplit(normalize_url(value))
        is_event = len([part for part in parts.path.split("/") if part]) >= 2
        if parts.scheme != "https" or parts.netloc not in ("calendly.com", "www.calendly.com") or not is_event:
            raise ValueError("Enter an HTTPS event link from calendly.com.")
    return value


def validate_time_zone(value: str) -> str:
    if value not in available_timezones():
        raise ValueError("Choose a supported time zone.")
    return value


class WorkspaceSettings(ApiModel):
    agency_name: Annotated[str, text(100, 1)]
    brand_color: Annotated[str, StringConstraints(pattern=r"^#[0-9A-Fa-f]{6}$")]
    logo_data_url: Annotated[str, AfterValidator(validate_logo)] = ""
    contact_email: Annotated[EmailStr, Field(max_length=254)]
    phone: Annotated[str, text(40)] = ""
    website: Annotated[str, text(2048), AfterValidator(lambda value: value and normalize_url(value) and value)] = ""
    location: Annotated[str, text(160)] = ""
    booking_url: Annotated[str, text(2048), AfterValidator(validate_booking_url)] = ""
    full_name: Annotated[str, text(100, 1)]
    time_zone: Annotated[str, AfterValidator(validate_time_zone)]


class LeadFormSettings(ApiModel):
    form_name: Annotated[str, text(100, 1)]
    heading: Annotated[str, text(120, 1)]
    description: Annotated[str, text(500, 10)]
    audit_scope: AuditScope
    require_contact_name: bool
    show_phone: bool
    show_location: bool
    show_maps_url: bool


class LeadFormResponse(LeadFormSettings):
    id: uuid.UUID
    is_published: bool


class PublicationRequest(ApiModel):
    is_published: bool


class WorkspaceResponse(ApiModel):
    settings: WorkspaceSettings
    lead_form: LeadFormResponse
