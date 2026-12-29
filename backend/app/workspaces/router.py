from fastapi import APIRouter

from app.auth.dependencies import CurrentUser, Database
from app.workspaces import service
from app.workspaces.schemas import LeadFormResponse, LeadFormSettings, PublicationRequest, WorkspaceResponse, WorkspaceSettings

router = APIRouter(prefix="/api/workspace", tags=["Workspace"])


@router.get("")
def read_workspace(current: CurrentUser, database: Database) -> WorkspaceResponse:
    lead_form = LeadFormResponse.model_validate(service.get_lead_form(database, current.user))
    return WorkspaceResponse(settings=service.read_settings(database, current.user), lead_form=lead_form)


@router.put("/settings")
def save_settings(values: WorkspaceSettings, current: CurrentUser, database: Database) -> WorkspaceSettings:
    service.save_settings(database, current.user, values)
    return values


@router.put("/lead-form")
def save_lead_form(values: LeadFormSettings, current: CurrentUser, database: Database) -> LeadFormResponse:
    return LeadFormResponse.model_validate(service.save_lead_form(database, current.user, values))


@router.put("/lead-form/publication")
def publish_lead_form(values: PublicationRequest, current: CurrentUser, database: Database) -> LeadFormResponse:
    return LeadFormResponse.model_validate(service.publish_lead_form(database, current.user, values.is_published))
