import uuid
from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.audits.checks import SCORING_VERSION, expected_checks, modules_in_scope
from app.audits.module import NOT_REACHED, AuditOutput, CheckResult
from app.audits.scoring import overall_score, score_checks
from app.leads.activity import log_activity
from app.leads.priority import calculate_priority
from app.models import Audit, AuditEvidence, Lead

FINISHED_STATUSES = ("completed", "partial")
MAX_LISTED_AUDITS = 1000
FINISHED_TEXT = {"completed": "Audit completed", "partial": "Audit partly completed", "failed": "Audit failed"}
# Local presence in the priority formula (Section 2.4.9).
LISTING_PRESENCE = {"passed": 100, "failed": 0}
UNKNOWN_PRESENCE = 50
STOPPED_REASON = "The audit stopped unexpectedly. Run it again."


class AuditNotFound(Exception):
    pass


class AuditAlreadyActive(Exception):
    pass


def queue_audit(database: Session, lead: Lead, scope: str, actor: str, retry_of: uuid.UUID | None = None) -> Audit:
    """Adds the audit to the caller's transaction, so a saved lead never loses its audit."""
    audit = Audit(
        id=uuid.uuid4(), lead_id=lead.id, target_url=lead.normalized_url, audit_scope=scope, retry_of=retry_of,
        business_category=lead.manual_business_category, scoring_config_version=SCORING_VERSION,
    )
    database.add(audit)
    try:
        database.flush()
    except IntegrityError as error:
        if "ix_audits_active_lead" not in str(error.orig):
            raise
        raise AuditAlreadyActive from error
    log_activity(database, lead, "audit_queued", "Audit queued", actor=actor, audit_id=str(audit.id))
    return audit


def list_audits(database: Session, workspace_id: uuid.UUID, lead_id: uuid.UUID | None = None) -> list[Audit]:
    query = select(Audit).join(Lead).where(Lead.workspace_id == workspace_id).options(selectinload(Audit.evidence))
    if lead_id:
        query = query.where(Audit.lead_id == lead_id)
    return list(database.scalars(query.order_by(Audit.created_at.desc(), Audit.id).limit(MAX_LISTED_AUDITS)))


def retry_audit(database: Session, workspace_id: uuid.UUID, audit_id: uuid.UUID) -> Audit:
    audit = database.get(Audit, audit_id)
    lead = database.get(Lead, audit.lead_id, with_for_update=True) if audit else None
    if not audit or not lead or lead.workspace_id != workspace_id:
        raise AuditNotFound
    retry = queue_audit(database, lead, audit.audit_scope, actor="agency", retry_of=audit.id)
    database.commit()
    return retry


def claim_next_audit(database: Session) -> Audit | None:
    """Two workers never take the same audit, because each one skips rows that another has locked."""
    audit = database.scalar(select(Audit).where(Audit.status == "queued").order_by(Audit.created_at).limit(1).with_for_update(skip_locked=True))
    if audit:
        audit.status, audit.started_at = "running", datetime.now(UTC)
    database.commit()
    return audit


def fail_stopped_audits(database: Session, time_limit_seconds: int) -> None:
    """A worker that was closed or crashed cannot finish its audits."""
    oldest_start = datetime.now(UTC) - timedelta(seconds=time_limit_seconds + 60)
    stopped = database.scalars(select(Audit.id).where(Audit.status == "running", Audit.started_at < oldest_start)).all()
    for audit_id in stopped:
        finish_audit(database, audit_id, AuditOutput(failure=STOPPED_REASON))


def finish_audit(database: Session, audit_id: uuid.UUID, output: AuditOutput) -> None:
    lead = database.scalar(select(Lead).join(Audit).where(Audit.id == audit_id).with_for_update(of=Lead))
    audit = database.get(Audit, audit_id, with_for_update=True, populate_existing=True)
    if not lead or not audit or audit.status != "running":  # the lead was deleted, or the audit already ended
        database.rollback()
        return

    states = []
    for module in modules_in_scope(audit.audit_scope):
        for check in expected_checks(module, audit.business_category):
            result = output.results.get(check.code) or CheckResult("not-checked", output.failure or NOT_REACHED, audit.target_url)
            states.append((module, check.code, result.state))
            database.add(AuditEvidence(
                audit_id=audit.id, module_name=module, check_code=check.code, check_state=result.state,
                measured_value=storable(result.observed, 600), source_url=storable(result.source, 2048),
            ))
    database.add_all(AuditEvidence(
        audit_id=audit.id, module_name="optimization", source_type="verification", check_code=item.code, check_state=item.state,
        element_ref=item.element, measured_value=storable(f"“{item.label}” {item.reason}", 600), source_url=storable(item.target, 2048),
    ) for item in output.verifications)

    scores = {module: score_checks((code, state) for name, code, state in states if name == module) for module in modules_in_scope(audit.audit_scope)}
    everything = score_checks((code, state) for _, code, state in states)
    if technical := scores.get("technical"):
        audit.technical_seo_status, audit.technical_seo_score = technical.status, technical.score
    if local := scores.get("local"):
        audit.local_seo_status, audit.local_seo_score = local.status, local.score
    if optimization := scores.get("optimization"):
        audit.website_opt_status, audit.website_opt_score = optimization.status, optimization.score
    audit.overall_score = overall_score(score.score for score in scores.values())
    audit.overall_coverage = everything.coverage
    audit.status = everything.status
    audit.error_summary = output.failure
    audit.completed_at = datetime.now(UTC)
    database.flush()
    update_priority(database, lead)
    log_activity(database, lead, f"audit_{audit.status}", FINISHED_TEXT[audit.status], actor="system", audit_id=str(audit.id))
    database.commit()


def update_priority(database: Session, lead: Lead) -> None:
    """Uses the latest usable audit, and prefers one with the scope that the lead has now."""
    finished = select(Audit).where(Audit.lead_id == lead.id, Audit.status.in_(FINISHED_STATUSES))
    audit = database.scalar(finished.order_by((Audit.audit_scope == lead.audit_scope).desc(), Audit.created_at.desc()).limit(1))
    lead.priority_score, lead.priority_breakdown = calculate_priority(
        lead.phone, lead.location, audit.overall_score if audit else None, audit.overall_coverage if audit else None,
        LISTING_PRESENCE.get(listing_state(database, audit), UNKNOWN_PRESENCE) if audit else UNKNOWN_PRESENCE,
    )


def listing_state(database: Session, audit: Audit) -> str | None:
    return database.scalar(select(AuditEvidence.check_state).where(AuditEvidence.audit_id == audit.id, AuditEvidence.check_code == "LS-01"))


def storable(text: str, maximum: int) -> str:
    """Website text can contain characters that PostgreSQL cannot store."""
    cleaned = "".join(character if character.isprintable() else " " for character in text)
    return cleaned if len(cleaned) <= maximum else f"{cleaned[: maximum - 1]}…"
