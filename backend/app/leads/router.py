import uuid
from typing import Annotated

from fastapi import APIRouter, Query

from app.auth.dependencies import CurrentUser, Database
from app.leads import service
from app.leads.schemas import ActivityResponse, CloseLeadRequest, CrmStage, LeadPage, LeadRequest, LeadResponse

router = APIRouter(prefix="/api", tags=["Leads"])


@router.get("/leads")
def list_leads(
    current: CurrentUser,
    database: Database,
    search: Annotated[str, Query(max_length=200)] = "",
    stage: CrmStage | None = None,
    page: Annotated[int, Query(ge=1, le=100_000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100, alias="pageSize")] = 20,
) -> LeadPage:
    leads, total = service.list_leads(database, current.user.workspace_id, search, stage, page, page_size)
    return LeadPage(items=[LeadResponse.model_validate(lead) for lead in leads], total=total, page=page, page_size=page_size)


@router.post("/leads", status_code=201)
def create_lead(values: LeadRequest, current: CurrentUser, database: Database) -> LeadResponse:
    lead = service.add_lead(
        database, values, current.user.workspace_id, "manual", current.user, category=values.manual_category, run_audit=values.run_audit,
    )
    return LeadResponse.model_validate(lead)


@router.get("/leads/{lead_id}")
def read_lead(lead_id: uuid.UUID, current: CurrentUser, database: Database) -> LeadResponse:
    return LeadResponse.model_validate(service.get_lead(database, current.user.workspace_id, lead_id))


@router.put("/leads/{lead_id}")
def update_lead(lead_id: uuid.UUID, values: LeadRequest, current: CurrentUser, database: Database) -> LeadResponse:
    return LeadResponse.model_validate(service.update_lead(database, current.user.workspace_id, lead_id, values))


@router.post("/leads/{lead_id}/close")
def close_lead(lead_id: uuid.UUID, values: CloseLeadRequest, current: CurrentUser, database: Database) -> LeadResponse:
    return LeadResponse.model_validate(service.close_lead(database, current.user.workspace_id, lead_id, values.note))


@router.delete("/leads/{lead_id}", status_code=204)
def delete_lead(lead_id: uuid.UUID, current: CurrentUser, database: Database) -> None:
    service.delete_lead(database, current.user.workspace_id, lead_id)


@router.get("/leads/{lead_id}/activities")
def list_activities(lead_id: uuid.UUID, current: CurrentUser, database: Database) -> list[ActivityResponse]:
    return [ActivityResponse.model_validate(activity) for activity in service.list_activities(database, current.user.workspace_id, lead_id)]


@router.get("/activities")
def list_recent_activities(current: CurrentUser, database: Database, limit: Annotated[int, Query(ge=1, le=50)] = 5) -> list[ActivityResponse]:
    activities = service.list_activities(database, current.user.workspace_id, limit=limit)
    return [ActivityResponse.model_validate(activity) for activity in activities]
