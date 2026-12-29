import uuid

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.url_validator import check_public_url
from app.audits.checks import can_run
from app.audits.service import AuditNotAvailable, queue_audit, update_priority
from app.leads.activity import log_activity
from app.leads.priority import calculate_priority
from app.leads.schemas import LeadDetails, LeadRequest, LeadSource
from app.models import AgencyUser, CrmActivity, Lead


class LeadNotFound(Exception):
    pass


class LeadAlreadyClosed(Exception):
    pass


def get_lead(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID, for_update: bool = False) -> Lead:
    lead = database.get(Lead, lead_id, with_for_update=for_update)
    # Another workspace's lead looks exactly like a missing one.
    if not lead or lead.workspace_id != workspace_id:
        raise LeadNotFound
    return lead


def list_leads(
    database: Session, workspace_id: uuid.UUID, search: str, stage: str | None, page: int, page_size: int,
) -> tuple[list[Lead], int]:
    query = select(Lead).where(Lead.workspace_id == workspace_id)
    if search.strip():
        columns = (Lead.business_name, Lead.client_name, Lead.client_email, Lead.website_url)
        query = query.where(or_(*(column.icontains(search.strip(), autoescape=True) for column in columns)))
    if stage:
        query = query.where(Lead.crm_stage == stage)
    total = database.scalar(select(func.count()).select_from(query.subquery())) or 0
    # The id keeps page boundaries stable when leads share a priority and time.
    ordered = query.order_by(Lead.priority_score.desc(), Lead.created_at.desc(), Lead.id)
    return list(database.scalars(ordered.offset((page - 1) * page_size).limit(page_size))), total


def add_lead(
    database: Session, values: LeadDetails, workspace_id: uuid.UUID, source: LeadSource, created_by: AgencyUser | None = None,
    category: str | None = None, run_audit: bool = False,
) -> Lead:
    if run_audit and not can_run(values.audit_scope):
        raise AuditNotAvailable
    normalized_url = check_public_url(values.website, get_settings().dns_timeout_seconds)
    score, breakdown = calculate_priority(values.phone, values.location)
    lead = Lead(
        id=uuid.uuid4(), workspace_id=workspace_id, agency_user_id=created_by.id if created_by else None, source=source, normalized_url=normalized_url,
        manual_business_category=category,
        priority_score=score, priority_breakdown=breakdown, **_contact_columns(values),
    )
    database.add(lead)
    database.flush()
    log_activity(database, lead, "lead_created", "Lead created", actor="agency" if created_by else "system", source=source)
    if run_audit:
        queue_audit(database, lead, lead.audit_scope, actor="agency" if created_by else "system")
    database.commit()
    return lead


def update_lead(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID, values: LeadRequest) -> Lead:
    # Look up DNS before locking the row, so a slow lookup never holds the lock.
    saved_url = get_lead(database, workspace_id, lead_id).website_url
    normalized_url = None if values.website == saved_url else check_public_url(values.website, get_settings().dns_timeout_seconds)
    database.rollback()

    lead = get_lead(database, workspace_id, lead_id, for_update=True)
    columns = _contact_columns(values)
    changed_fields = [name for name, value in columns.items() if getattr(lead, name) != value]
    for name in changed_fields:
        setattr(lead, name, columns[name])
    if normalized_url:
        lead.normalized_url = normalized_url
    if changed_fields:
        update_priority(database, lead)
        log_activity(database, lead, "lead_edited", "Contact details edited", fields=changed_fields)
    if lead.manual_business_category != values.manual_category:
        lead.manual_business_category = values.manual_category
        text = "Business category set" if values.manual_category else "Business category set to automatic"
        log_activity(database, lead, "category_changed", text, category=values.manual_category)
    if values.run_audit:
        queue_audit(database, lead, lead.audit_scope, actor="agency")
    database.commit()
    return lead


def close_lead(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID, note: str) -> Lead:
    lead = get_lead(database, workspace_id, lead_id, for_update=True)
    if lead.crm_stage == "closed":
        raise LeadAlreadyClosed
    previous_stage, lead.crm_stage = lead.crm_stage, "closed"
    lead.follow_up_flag = False
    log_activity(database, lead, "lead_closed", "Lead closed", note=note, previous_stage=previous_stage)
    database.commit()
    return lead


def delete_lead(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID) -> None:
    database.delete(get_lead(database, workspace_id, lead_id, for_update=True))
    database.commit()


def list_activities(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID | None = None, limit: int | None = None) -> list[CrmActivity]:
    query = select(CrmActivity).join(Lead).where(Lead.workspace_id == workspace_id)
    if lead_id:
        get_lead(database, workspace_id, lead_id)
        query = query.where(CrmActivity.lead_id == lead_id)
    return list(database.scalars(query.order_by(CrmActivity.created_at.desc(), CrmActivity.id).limit(limit)))


def _contact_columns(values: LeadDetails) -> dict[str, str]:
    return {
        "client_name": values.contact_name, "business_name": values.business_name, "client_email": values.email,
        "phone": values.phone, "location": values.location, "website_url": values.website,
        "maps_url": values.maps_url, "audit_scope": values.audit_scope,
    }
