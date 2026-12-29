import re
import uuid
from datetime import datetime
from typing import Annotated, Any, Literal
from urllib.parse import urlsplit

from pydantic import AfterValidator, EmailStr, Field

from app.core.schemas import ApiModel, text
from app.core.url_validator import normalize_url

CrmStage = Literal["new-lead", "audit-completed", "report-sent", "meeting-scheduled", "closed"]


BusinessCategory = Literal["Restaurant", "Clinic", "Law Firm", "Online Store", "Salon", "Real Estate", "Digital Agency", "Other"]
AuditScope = Literal["all", "technical", "local", "optimization"]
LeadSource = Literal["manual", "hosted-form"]

GOOGLE_DOMAIN = re.compile(r"(?:www\.)?google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})")
GOOGLE_MAPS_DOMAIN = re.compile(r"maps\.google\.(?:com|[a-z]{2}|(?:com|co)\.[a-z]{2})")


def validate_maps_url(value: str) -> str:
    if value:
        parts = urlsplit(normalize_url(value))
        hostname = parts.hostname or ""
        is_short_link = hostname in ("maps.app.goo.gl", "g.page") and len(parts.path) > 1
        is_maps_page = bool(GOOGLE_DOMAIN.fullmatch(hostname)) and (parts.path == "/maps" or parts.path.startswith("/maps/"))
        if not (is_short_link or is_maps_page or GOOGLE_MAPS_DOMAIN.fullmatch(hostname)):
            raise ValueError("Use a Google Maps or Google Business Profile link.")
    return value


OptionalMapsUrl = Annotated[str, text(2048), AfterValidator(validate_maps_url)]


class LeadDetails(ApiModel):
    contact_name: Annotated[str, text(100)]
    business_name: Annotated[str, text(150, 1)]
    email: Annotated[EmailStr, Field(max_length=254)]
    phone: Annotated[str, text(40)] = ""
    location: Annotated[str, text(200)] = ""
    website: Annotated[str, text(2048, 1)]
    maps_url: OptionalMapsUrl = ""
    audit_scope: AuditScope = "all"


class LeadRequest(LeadDetails):
    contact_name: Annotated[str, text(100, 1)]
    # Empty lets the system choose the category.
    manual_category: BusinessCategory | None = None
    run_audit: bool = False


class CloseLeadRequest(ApiModel):
    note: Annotated[str, text(500)] = ""


class LeadResponse(ApiModel):
    id: uuid.UUID
    contact_name: str = Field(validation_alias="client_name")
    business_name: str
    email: str = Field(validation_alias="client_email")
    phone: str
    location: str
    website: str = Field(validation_alias="website_url")
    maps_url: str
    audit_scope: AuditScope
    source: LeadSource
    manual_category: str | None = Field(validation_alias="manual_business_category")
    crm_stage: CrmStage
    needs_follow_up: bool = Field(validation_alias="follow_up_flag")
    priority: int = Field(validation_alias="priority_score")
    priority_breakdown: dict[str, Any]
    created_at: datetime
    updated_at: datetime


class LeadPage(ApiModel):
    items: list[LeadResponse]
    total: int
    page: int
    page_size: int


class ActivityResponse(ApiModel):
    id: uuid.UUID
    lead_id: uuid.UUID
    activity_type: str
    description: str
    outcome_status: str | None
    actor: Literal["system", "agency"]
    details: dict[str, Any]
    created_at: datetime
