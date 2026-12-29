import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text, false, func, text, true
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base

CRM_STAGES = ("new-lead", "audit-completed", "report-sent", "meeting-scheduled", "closed")
BUSINESS_CATEGORIES = ("Restaurant", "Clinic", "Law Firm", "Online Store", "Salon", "Real Estate", "Digital Agency", "Other")
ACTORS = ("system", "agency")
AUDIT_SCOPES = ("all", "technical", "local", "optimization")
LEAD_SOURCES = ("manual", "hosted-form")
AUDIT_STATUSES = ("queued", "running", "completed", "partial", "failed")
MODULE_STATUSES = ("completed", "partial", "failed")
EVIDENCE_TYPES = ("deterministic", "verification")
CHECK_STATES = ("passed", "warning", "failed", "not-checked", "inapplicable")


def one_of(column: str, values: tuple[str, ...]) -> str:
    return f"{column} IN ({', '.join(repr(value) for value in values)})"


class Workspace(Base):
    """One agency. Every lead and user belongs to exactly one workspace."""

    __tablename__ = "workspaces"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    agency_name: Mapped[str] = mapped_column(String(100))
    brand_color: Mapped[str] = mapped_column(String(7), server_default="#00BF62", default="#00BF62")
    logo_data_url: Mapped[str] = mapped_column(Text, server_default="", default="")
    contact_email: Mapped[str] = mapped_column(String(254))
    phone: Mapped[str] = mapped_column(String(40), server_default="", default="")
    website: Mapped[str] = mapped_column(Text, server_default="", default="")
    location: Mapped[str] = mapped_column(String(160), server_default="", default="")
    booking_url: Mapped[str] = mapped_column(Text, server_default="", default="")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class LeadForm(Base):
    """The public form of a workspace. Its random id is the public link."""

    __tablename__ = "lead_forms"
    __table_args__ = (CheckConstraint(one_of("audit_scope", AUDIT_SCOPES), name="ck_lead_forms_audit_scope"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("workspaces.id", ondelete="CASCADE"), unique=True)
    is_published: Mapped[bool] = mapped_column(server_default=false(), default=False)
    form_name: Mapped[str] = mapped_column(String(100), default="Website audit request")
    heading: Mapped[str] = mapped_column(String(120), default="Discover your website’s next opportunity.")
    description: Mapped[str] = mapped_column(
        String(500), default="Share a few details about your business to request a website review from our team.",
    )
    audit_scope: Mapped[str] = mapped_column(String(20), default="all")
    require_contact_name: Mapped[bool] = mapped_column(default=True)
    show_phone: Mapped[bool] = mapped_column(default=False)
    show_location: Mapped[bool] = mapped_column(default=True)
    show_maps_url: Mapped[bool] = mapped_column(default=False)


class AgencyUser(Base):
    __tablename__ = "agency_users"
    # The service stores lowercase emails; this makes the unique constraint case-insensitive.
    __table_args__ = (CheckConstraint("email = lower(email)", name="ck_agency_users_email_lowercase"),)

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("workspaces.id"))
    email: Mapped[str] = mapped_column(String(254), unique=True)
    password_hash: Mapped[str] = mapped_column(Text)
    full_name: Mapped[str] = mapped_column(String(100))
    time_zone: Mapped[str] = mapped_column(String(64), server_default="UTC", default="UTC")
    is_active: Mapped[bool] = mapped_column(server_default=true(), default=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class Lead(Base):
    __tablename__ = "leads"
    __table_args__ = (
        CheckConstraint(one_of("crm_stage", CRM_STAGES), name="ck_leads_crm_stage"),
        CheckConstraint(one_of("manual_business_category", BUSINESS_CATEGORIES), name="ck_leads_manual_business_category"),
        CheckConstraint("priority_score BETWEEN 0 AND 100", name="ck_leads_priority_score"),
        CheckConstraint(one_of("audit_scope", AUDIT_SCOPES), name="ck_leads_audit_scope"),
        CheckConstraint(one_of("source", LEAD_SOURCES), name="ck_leads_source"),
        Index("ix_leads_workspace_id_crm_stage", "workspace_id", "crm_stage"),
        Index("ix_leads_workspace_id_priority_score", "workspace_id", "priority_score"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("workspaces.id"))
    # Empty when the lead came from the public form.
    agency_user_id: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("agency_users.id"))
    client_name: Mapped[str] = mapped_column(String(100))
    business_name: Mapped[str] = mapped_column(String(150))
    client_email: Mapped[str] = mapped_column(String(254))
    phone: Mapped[str] = mapped_column(String(40), server_default="", default="")
    location: Mapped[str] = mapped_column(String(200), server_default="", default="")
    website_url: Mapped[str] = mapped_column(Text)
    normalized_url: Mapped[str] = mapped_column(Text)
    maps_url: Mapped[str] = mapped_column(Text, server_default="", default="")
    audit_scope: Mapped[str] = mapped_column(String(20), server_default="all", default="all")
    source: Mapped[str] = mapped_column(String(20), server_default="manual", default="manual")
    manual_business_category: Mapped[str | None] = mapped_column(String(30))
    crm_stage: Mapped[str] = mapped_column(String(30), server_default="new-lead", default="new-lead")
    follow_up_flag: Mapped[bool] = mapped_column(server_default=false(), default=False)
    priority_score: Mapped[int]
    priority_breakdown: Mapped[dict[str, Any]] = mapped_column(JSONB)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())


class CrmActivity(Base):
    __tablename__ = "crm_activities"
    __table_args__ = (
        CheckConstraint(one_of("actor", ACTORS), name="ck_crm_activities_actor"),
        Index("ix_crm_activities_lead_id_created_at", "lead_id", "created_at"),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lead_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"))
    activity_type: Mapped[str] = mapped_column(String(40))
    description: Mapped[str] = mapped_column(Text)
    outcome_status: Mapped[str | None] = mapped_column(String(30))
    actor: Mapped[str] = mapped_column(String(10))
    # "metadata" is reserved by SQLAlchemy, so only the attribute name differs.
    details: Mapped[dict[str, Any]] = mapped_column("metadata", JSONB, server_default="{}", default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.clock_timestamp())


class Audit(Base):
    """One audit run. The table is also the job queue: a worker takes the oldest queued row."""

    __tablename__ = "audits"
    __table_args__ = (
        CheckConstraint(one_of("audit_scope", AUDIT_SCOPES), name="ck_audits_audit_scope"),
        CheckConstraint(one_of("status", AUDIT_STATUSES), name="ck_audits_status"),
        CheckConstraint(one_of("technical_seo_status", MODULE_STATUSES), name="ck_audits_technical_seo_status"),
        CheckConstraint(one_of("local_seo_status", MODULE_STATUSES), name="ck_audits_local_seo_status"),
        CheckConstraint(one_of("website_opt_status", MODULE_STATUSES), name="ck_audits_website_opt_status"),
        Index("ix_audits_lead_id_created_at", "lead_id", "created_at"),
        Index("ix_audits_active_lead", "lead_id", unique=True, postgresql_where=text("status IN ('queued', 'running')")),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    lead_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("leads.id", ondelete="CASCADE"))
    retry_of: Mapped[uuid.UUID | None] = mapped_column(ForeignKey("audits.id", ondelete="SET NULL"))
    # Copied from the lead, because the lead can change while the audit runs.
    target_url: Mapped[str] = mapped_column(Text)
    audit_scope: Mapped[str] = mapped_column(String(20))
    business_category: Mapped[str | None] = mapped_column(String(30))
    status: Mapped[str] = mapped_column(String(20), server_default="queued", default="queued")
    # Empty until the module has run, or when it is not in the scope.
    technical_seo_status: Mapped[str | None] = mapped_column(String(20))
    technical_seo_score: Mapped[int | None]
    local_seo_status: Mapped[str | None] = mapped_column(String(20))
    local_seo_score: Mapped[int | None]
    website_opt_status: Mapped[str | None] = mapped_column(String(20))
    website_opt_score: Mapped[int | None]
    overall_score: Mapped[int | None]
    overall_coverage: Mapped[int | None]
    scoring_config_version: Mapped[str] = mapped_column(String(20))
    error_summary: Mapped[str | None] = mapped_column(Text)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    evidence: Mapped[list["AuditEvidence"]] = relationship(order_by="AuditEvidence.check_code", passive_deletes=True)


class AuditEvidence(Base):
    """The outcome of one check, or of one page element that was verified for it. Phase 7 adds model rows."""

    __tablename__ = "audit_evidence"
    __table_args__ = (
        CheckConstraint(one_of("check_state", CHECK_STATES), name="ck_audit_evidence_check_state"),
        CheckConstraint(one_of("source_type", EVIDENCE_TYPES), name="ck_audit_evidence_source_type"),
        Index("ix_audit_evidence_audit_id", "audit_id"),
        Index("ix_audit_evidence_one_result", "audit_id", "check_code", unique=True, postgresql_where=text("source_type = 'deterministic'")),
    )

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    audit_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("audits.id", ondelete="CASCADE"))
    module_name: Mapped[str] = mapped_column(String(20))
    source_type: Mapped[str] = mapped_column(String(20), server_default="deterministic", default="deterministic")
    check_code: Mapped[str] = mapped_column(String(10))
    check_state: Mapped[str] = mapped_column(String(20))
    # Which element of the page was verified, such as link[4].
    element_ref: Mapped[str | None] = mapped_column(String(40))
    measured_value: Mapped[str] = mapped_column(Text)
    source_url: Mapped[str] = mapped_column(Text)
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
