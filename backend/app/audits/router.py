import uuid

from fastapi import APIRouter

from app.audits import service
from app.audits.schemas import AuditResponse, to_response
from app.auth.dependencies import CurrentUser, Database

router = APIRouter(prefix="/api", tags=["Audits"])


@router.get("/audits", response_model_exclude_none=True)
def list_audits(current: CurrentUser, database: Database) -> list[AuditResponse]:
    return [to_response(audit) for audit in service.list_audits(database, current.user.workspace_id)]


@router.post("/audits/{audit_id}/retry", status_code=201, response_model_exclude_none=True)
def retry_audit(audit_id: uuid.UUID, current: CurrentUser, database: Database) -> AuditResponse:
    return to_response(service.retry_audit(database, current.user.workspace_id, audit_id))


@router.get("/leads/{lead_id}/audits", response_model_exclude_none=True)
def list_lead_audits(lead_id: uuid.UUID, current: CurrentUser, database: Database) -> list[AuditResponse]:
    """Every run of one lead with its findings and evidence."""
    return [to_response(audit, with_details=True) for audit in service.list_audits(database, current.user.workspace_id, lead_id)]
