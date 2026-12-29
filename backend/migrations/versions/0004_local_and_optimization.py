"""local SEO, website optimization, and verified elements"""

import sqlalchemy as sa
from alembic import op

revision = "0004"
down_revision = "0003"
branch_labels = None
depends_on = None

MODULES = ("local_seo", "website_opt")


def upgrade() -> None:
    for module in MODULES:
        op.add_column("audits", sa.Column(f"{module}_status", sa.String(20)))
        op.add_column("audits", sa.Column(f"{module}_score", sa.Integer()))
        op.create_check_constraint(f"ck_audits_{module}_status", "audits", f"{module}_status IN ('completed', 'partial', 'failed')")
    op.add_column("audit_evidence", sa.Column("source_type", sa.String(20), server_default="deterministic", nullable=False))
    op.add_column("audit_evidence", sa.Column("element_ref", sa.String(40)))
    op.create_check_constraint("ck_audit_evidence_source_type", "audit_evidence", "source_type IN ('deterministic', 'verification')")
    # One result for each check, but any number of verified elements.
    op.drop_index("ix_audit_evidence_audit_id_check_code", "audit_evidence")
    op.create_index("ix_audit_evidence_audit_id", "audit_evidence", ["audit_id"])
    op.create_index("ix_audit_evidence_one_result", "audit_evidence", ["audit_id", "check_code"], unique=True, postgresql_where=sa.text("source_type = 'deterministic'"))


def downgrade() -> None:
    op.execute("DELETE FROM audit_evidence WHERE source_type <> 'deterministic'")
    op.drop_index("ix_audit_evidence_one_result", "audit_evidence")
    op.drop_index("ix_audit_evidence_audit_id", "audit_evidence")
    op.create_index("ix_audit_evidence_audit_id_check_code", "audit_evidence", ["audit_id", "check_code"], unique=True)
    op.drop_constraint("ck_audit_evidence_source_type", "audit_evidence")
    op.drop_column("audit_evidence", "element_ref")
    op.drop_column("audit_evidence", "source_type")
    for module in MODULES:
        op.drop_constraint(f"ck_audits_{module}_status", "audits")
        op.drop_column("audits", f"{module}_score")
        op.drop_column("audits", f"{module}_status")
