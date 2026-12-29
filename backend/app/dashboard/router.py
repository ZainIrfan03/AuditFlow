from fastapi import APIRouter
from sqlalchemy import func, select

from app.auth.dependencies import CurrentUser, Database
from app.core.schemas import ApiModel
from app.models import CRM_STAGES, Lead

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


class DashboardResponse(ApiModel):
    """Audit, report, and booking counts are added in the phases that create them."""

    total_leads: int
    leads_by_stage: dict[str, int]


@router.get("")
def read_dashboard(current: CurrentUser, database: Database) -> DashboardResponse:
    query = select(Lead.crm_stage, func.count()).where(Lead.workspace_id == current.user.workspace_id).group_by(Lead.crm_stage)
    counts = {stage: count for stage, count in database.execute(query)}
    return DashboardResponse(total_leads=sum(counts.values()), leads_by_stage={stage: counts.get(stage, 0) for stage in CRM_STAGES})
