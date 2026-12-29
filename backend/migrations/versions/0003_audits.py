"""audits"""

import sqlalchemy as sa
from alembic import op

revision = "0003"
down_revision = "0002"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "audits",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("lead_id", sa.Uuid(), sa.ForeignKey("leads.id", ondelete="CASCADE"), nullable=False),
        sa.Column("retry_of", sa.Uuid(), sa.ForeignKey("audits.id", ondelete="SET NULL")),
        sa.Column("target_url", sa.Text(), nullable=False),
        sa.Column("audit_scope", sa.String(20), nullable=False),
        sa.Column("business_category", sa.String(30)),
        sa.Column("status", sa.String(20), server_default="queued", nullable=False),
        sa.Column("technical_seo_status", sa.String(20)),
        sa.Column("technical_seo_score", sa.Integer()),
        sa.Column("overall_score", sa.Integer()),
        sa.Column("overall_coverage", sa.Integer()),
        sa.Column("scoring_config_version", sa.String(20), nullable=False),
        sa.Column("error_summary", sa.Text()),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True)),
        sa.Column("completed_at", sa.DateTime(timezone=True)),
        sa.CheckConstraint("audit_scope IN ('all', 'technical', 'local', 'optimization')", name="ck_audits_audit_scope"),
        sa.CheckConstraint("status IN ('queued', 'running', 'completed', 'partial', 'failed')", name="ck_audits_status"),
        sa.CheckConstraint("technical_seo_status IN ('completed', 'partial', 'failed')", name="ck_audits_technical_seo_status"),
    )
    op.create_index("ix_audits_lead_id_created_at", "audits", ["lead_id", "created_at"])
    # At most one queued or running audit for each lead.
    op.create_index("ix_audits_active_lead", "audits", ["lead_id"], unique=True, postgresql_where=sa.text("status IN ('queued', 'running')"))
    op.create_table(
        "audit_evidence",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("audit_id", sa.Uuid(), sa.ForeignKey("audits.id", ondelete="CASCADE"), nullable=False),
        sa.Column("module_name", sa.String(20), nullable=False),
        sa.Column("check_code", sa.String(10), nullable=False),
        sa.Column("check_state", sa.String(20), nullable=False),
        sa.Column("measured_value", sa.Text(), nullable=False),
        sa.Column("source_url", sa.Text(), nullable=False),
        sa.Column("recorded_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("check_state IN ('passed', 'warning', 'failed', 'not-checked', 'inapplicable')", name="ck_audit_evidence_check_state"),
    )
    op.create_index("ix_audit_evidence_audit_id_check_code", "audit_evidence", ["audit_id", "check_code"], unique=True)


def downgrade() -> None:
    op.drop_table("audit_evidence")
    op.drop_table("audits")
