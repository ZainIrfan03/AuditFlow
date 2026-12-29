import uuid
from typing import Annotated

from fastapi import APIRouter, HTTPException, Request
from pydantic import EmailStr, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.audits.checks import can_run
from app.auth.dependencies import Database, RedisClient
from app.core.rate_limit import allow_request
from app.core.schemas import ApiModel, text
from app.leads.schemas import LeadDetails, OptionalMapsUrl
from app.leads.service import add_lead
from app.models import LeadForm, Workspace
from app.workspaces.schemas import AuditScope

router = APIRouter(prefix="/api/public/forms", tags=["Public lead form"])

HOUR = 60 * 60


class PublicForm(ApiModel):
    heading: str
    description: str
    agency_name: str
    brand_color: str
    logo_data_url: str
    audit_scope: AuditScope
    require_contact_name: bool
    show_phone: bool
    show_location: bool
    show_maps_url: bool


class FormSubmission(ApiModel):
    business_name: Annotated[str, text(150, 1)]
    website: Annotated[str, text(2048, 1)]
    email: Annotated[EmailStr, Field(max_length=254)]
    contact_name: Annotated[str, text(100)] = ""
    phone: Annotated[str, text(40)] = ""
    location: Annotated[str, text(200)] = ""
    maps_url: OptionalMapsUrl = ""
    # People never see this field, so only automated spam fills it in.
    fax_number: Annotated[str, Field(max_length=200)] = ""


def get_published_form(database: Session, form_id: uuid.UUID) -> tuple[LeadForm, Workspace]:
    row = database.execute(
        select(LeadForm, Workspace).join(Workspace, Workspace.id == LeadForm.workspace_id).where(LeadForm.id == form_id, LeadForm.is_published),
    ).first()
    if not row:
        raise HTTPException(404, "This form is not available.")
    return row[0], row[1]


@router.get("/{form_id}")
def read_form(form_id: uuid.UUID, database: Database) -> PublicForm:
    lead_form, workspace = get_published_form(database, form_id)
    return PublicForm(**{
        name: getattr(workspace if name in ("agency_name", "brand_color", "logo_data_url") else lead_form, name) for name in PublicForm.model_fields
    })


@router.post("/{form_id}/submissions", status_code=201)
def submit_form(form_id: uuid.UUID, values: FormSubmission, request: Request, database: Database, redis: RedisClient) -> dict[str, str]:
    lead_form, workspace = get_published_form(database, form_id)
    ip_address = request.client.host if request.client else "unknown"
    if not allow_request(redis, f"form-ip:{form_id}:{ip_address}", 10, HOUR) or not allow_request(redis, f"form:{form_id}", 200, HOUR):
        raise HTTPException(429, "Too many requests. Please try again later.")
    if lead_form.require_contact_name and not values.contact_name:
        raise HTTPException(422, "Enter your name.")
    if not values.fax_number:
        # Fields the agency turned off are ignored, and the scope always comes from the saved form.
        details = LeadDetails(
            business_name=values.business_name, website=values.website, email=values.email, contact_name=values.contact_name,
            phone=values.phone if lead_form.show_phone else "",
            location=values.location if lead_form.show_location else "",
            maps_url=values.maps_url if lead_form.show_maps_url else "",
            audit_scope=lead_form.audit_scope,
        )
        add_lead(database, details, workspace.id, source="hosted-form", run_audit=can_run(lead_form.audit_scope))
    return {"status": "received"}
