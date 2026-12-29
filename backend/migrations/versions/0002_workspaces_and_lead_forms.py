"""workspaces_and_lead_forms"""

import uuid

import sqlalchemy as sa
from alembic import op

revision = "0002"
down_revision = "0001"
branch_labels = None
depends_on = None

SCOPES = "audit_scope IN ('all', 'technical', 'local', 'optimization')"


def upgrade() -> None:
    workspaces = op.create_table(
        "workspaces",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("agency_name", sa.String(100), nullable=False),
        sa.Column("brand_color", sa.String(7), server_default="#00BF62", nullable=False),
        sa.Column("logo_data_url", sa.Text(), server_default="", nullable=False),
        sa.Column("contact_email", sa.String(254), nullable=False),
        sa.Column("phone", sa.String(40), server_default="", nullable=False),
        sa.Column("website", sa.Text(), server_default="", nullable=False),
        sa.Column("location", sa.String(160), server_default="", nullable=False),
        sa.Column("booking_url", sa.Text(), server_default="", nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    lead_forms = op.create_table(
        "lead_forms",
        sa.Column("id", sa.Uuid(), primary_key=True),
        sa.Column("workspace_id", sa.Uuid(), sa.ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, unique=True),
        sa.Column("is_published", sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.Column("form_name", sa.String(100), nullable=False),
        sa.Column("heading", sa.String(120), nullable=False),
        sa.Column("description", sa.String(500), nullable=False),
        sa.Column("audit_scope", sa.String(20), nullable=False),
        sa.Column("require_contact_name", sa.Boolean(), nullable=False),
        sa.Column("show_phone", sa.Boolean(), nullable=False),
        sa.Column("show_location", sa.Boolean(), nullable=False),
        sa.Column("show_maps_url", sa.Boolean(), nullable=False),
        sa.CheckConstraint(SCOPES, name="ck_lead_forms_audit_scope"),
    )
    op.add_column("agency_users", sa.Column("workspace_id", sa.Uuid(), sa.ForeignKey("workspaces.id"), nullable=True))
    op.add_column("agency_users", sa.Column("time_zone", sa.String(64), server_default="UTC", nullable=False))
    op.add_column("leads", sa.Column("workspace_id", sa.Uuid(), sa.ForeignKey("workspaces.id"), nullable=True))
    op.add_column("leads", sa.Column("maps_url", sa.Text(), server_default="", nullable=False))
    op.add_column("leads", sa.Column("audit_scope", sa.String(20), server_default="all", nullable=False))
    op.add_column("leads", sa.Column("source", sa.String(20), server_default="manual", nullable=False))

    # Phase 1 accounts shared every lead, so they stay together in one workspace.
    connection = op.get_bind()
    contact_email = connection.scalar(sa.text("SELECT email FROM agency_users ORDER BY created_at LIMIT 1"))
    if contact_email:
        workspace_id = uuid.uuid4()
        op.bulk_insert(workspaces, [{"id": workspace_id, "agency_name": "My agency", "contact_email": contact_email}])
        op.bulk_insert(lead_forms, [{
            "id": uuid.uuid4(), "workspace_id": workspace_id, "form_name": "Website audit request",
            "heading": "Discover your website’s next opportunity.",
            "description": "Share a few details about your business to request a website review from our team.",
            "audit_scope": "all", "require_contact_name": True, "show_phone": False, "show_location": True, "show_maps_url": False,
        }])
        for table in ("agency_users", "leads"):
            connection.execute(sa.text(f"UPDATE {table} SET workspace_id = :id"), {"id": workspace_id})

    op.alter_column("agency_users", "workspace_id", nullable=False)
    op.alter_column("leads", "workspace_id", nullable=False)
    op.alter_column("leads", "agency_user_id", nullable=True)
    op.create_check_constraint("ck_leads_audit_scope", "leads", SCOPES)
    op.create_check_constraint("ck_leads_source", "leads", "source IN ('manual', 'hosted-form')")
    op.drop_index("ix_leads_crm_stage", table_name="leads")
    op.drop_index("ix_leads_priority_score", table_name="leads")
    op.create_index("ix_leads_workspace_id_crm_stage", "leads", ["workspace_id", "crm_stage"])
    op.create_index("ix_leads_workspace_id_priority_score", "leads", ["workspace_id", "priority_score"])


def downgrade() -> None:
    raise NotImplementedError("Removing workspaces would mix the leads of different agencies.")
