from sqlalchemy.orm import Session

from app.models import CrmActivity, Lead


def log_activity(database: Session, lead: Lead, activity_type: str, description: str, actor: str = "agency", **details: object) -> None:
    database.add(CrmActivity(lead_id=lead.id, activity_type=activity_type, description=description, actor=actor, details=details))
