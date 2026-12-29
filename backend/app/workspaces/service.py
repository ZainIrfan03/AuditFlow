from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import AgencyUser, LeadForm, Workspace
from app.workspaces.schemas import LeadFormSettings, WorkspaceSettings

USER_FIELDS = {"full_name", "time_zone"}


def create_workspace(database: Session, name: str, contact_email: str) -> Workspace:
    """Add a workspace and its lead form. The caller commits."""
    workspace = Workspace(agency_name=name, contact_email=contact_email)
    database.add(workspace)
    database.flush()
    database.add(LeadForm(workspace_id=workspace.id))
    return workspace


def get_lead_form(database: Session, user: AgencyUser) -> LeadForm:
    return database.scalars(select(LeadForm).where(LeadForm.workspace_id == user.workspace_id)).one()


def read_settings(database: Session, user: AgencyUser) -> WorkspaceSettings:
    workspace = database.get_one(Workspace, user.workspace_id)
    return WorkspaceSettings.model_construct(**{
        name: getattr(user if name in USER_FIELDS else workspace, name) for name in WorkspaceSettings.model_fields
    })


def save_settings(database: Session, user: AgencyUser, values: WorkspaceSettings) -> None:
    workspace = database.get_one(Workspace, user.workspace_id)
    for name, value in values:
        setattr(user if name in USER_FIELDS else workspace, name, value)
    database.commit()


def save_lead_form(database: Session, user: AgencyUser, values: LeadFormSettings) -> LeadForm:
    lead_form = get_lead_form(database, user)
    for name, value in values:
        setattr(lead_form, name, value)
    database.commit()
    return lead_form


def publish_lead_form(database: Session, user: AgencyUser, is_published: bool) -> LeadForm:
    lead_form = get_lead_form(database, user)
    lead_form.is_published = is_published
    database.commit()
    return lead_form
