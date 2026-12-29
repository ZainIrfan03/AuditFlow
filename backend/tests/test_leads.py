import uuid

import pytest

from app.leads.priority import calculate_priority
from app.models import CrmActivity, Lead

LEAD = {"contactName": "Jordan Lee", "businessName": "Evergreen Plumbing", "email": "jordan@evergreen.com", "phone": "", "location": "", "website": "https://example.com"}

pytestmark = pytest.mark.usefixtures("public_dns")


def add_lead(client, **changes):
    return client.post("/api/leads", json={**LEAD, **changes})


def test_creates_a_lead_with_stage_priority_and_activity(client, user):
    response = add_lead(client, phone="+1 202-555-0148")
    assert response.status_code == 201
    lead = response.json()
    assert (lead["crmStage"], lead["priority"], lead["needsFollowUp"], lead["website"]) == ("new-lead", 40, False, "https://example.com")
    [activity] = client.get(f"/api/leads/{lead['id']}/activities").json()
    assert (activity["activityType"], activity["actor"]) == ("lead_created", "agency")


@pytest.mark.parametrize("changes, field", [
    ({"contactName": "  "}, "contactName"), ({"businessName": ""}, "businessName"), ({"email": "invalid"}, "email"),
    ({"website": "ftp://example.com"}, "website"), ({"website": "https://internal.example.com"}, "website"),
    ({"website": "https://mixed.example.com"}, "website"), ({"website": "https://missing.example.com"}, "website"),
])
def test_rejects_invalid_leads_and_saves_nothing(client, database, changes, field):
    response = add_lead(client, **changes)
    assert response.status_code == 422
    assert response.json()["fields"][0]["field"] == field
    assert database.query(Lead).count() == 0


def test_editing_recalculates_priority_and_logs_the_changed_fields(client):
    lead_id = add_lead(client).json()["id"]
    updated = client.put(f"/api/leads/{lead_id}", json={**LEAD, "phone": "123", "location": "Denver"}).json()
    assert updated["priority"] == 50
    assert updated["updatedAt"] > updated["createdAt"]
    client.put(f"/api/leads/{lead_id}", json={**LEAD, "phone": "123", "location": "Denver"})
    activities = client.get(f"/api/leads/{lead_id}/activities").json()
    assert [activity["activityType"] for activity in activities] == ["lead_edited", "lead_created"]
    assert activities[0]["details"] == {"fields": ["phone", "location"]}


def test_editing_checks_a_changed_website(client):
    lead_id = add_lead(client).json()["id"]
    assert client.put(f"/api/leads/{lead_id}", json={**LEAD, "website": "https://internal.example.com"}).status_code == 422
    assert client.get(f"/api/leads/{lead_id}").json()["website"] == LEAD["website"]


def test_closing_is_final(client):
    lead_id = add_lead(client).json()["id"]
    assert client.post(f"/api/leads/{lead_id}/close", json={"note": "Chose another agency"}).json()["crmStage"] == "closed"
    assert client.post(f"/api/leads/{lead_id}/close", json={}).status_code == 409
    assert client.get(f"/api/leads/{lead_id}/activities").json()[0]["details"]["note"] == "Chose another agency"


def test_deleting_removes_the_timeline(client, database):
    lead_id = add_lead(client).json()["id"]
    assert client.delete(f"/api/leads/{lead_id}").status_code == 204
    assert client.get(f"/api/leads/{lead_id}").status_code == 404
    assert database.query(CrmActivity).count() == 0


def test_searches_filters_and_pages(client):
    for number in range(3):
        add_lead(client, businessName=f"Shop {number}")
    closed_id = add_lead(client, businessName="100% Clean", phone="1").json()["id"]
    client.post(f"/api/leads/{closed_id}/close", json={})
    names = lambda **params: [lead["businessName"] for lead in client.get("/api/leads", params=params).json()["items"]]
    assert names()[0] == "100% Clean"
    assert names(search="%") == ["100% Clean"]
    assert names(search="shop 1") == ["Shop 1"]
    assert names(stage="closed") == ["100% Clean"]
    pages = [client.get("/api/leads", params={"page": page, "pageSize": 3}).json() for page in (1, 2)]
    assert [len(page["items"]) for page in pages] == [3, 1] and pages[0]["total"] == 4
    assert client.get("/api/leads", params={"stage": "unknown"}).status_code == 422


def test_dashboard_counts_every_stage(client):
    add_lead(client)
    client.post(f"/api/leads/{add_lead(client).json()['id']}/close", json={})
    assert client.get("/api/dashboard").json() == {
        "totalLeads": 2, "leadsByStage": {"new-lead": 1, "audit-completed": 0, "report-sent": 0, "meeting-scheduled": 0, "closed": 1},
    }


@pytest.mark.parametrize("method, path", [
    ("GET", "/api/leads"), ("POST", "/api/leads"), ("GET", f"/api/leads/{uuid.uuid4()}"), ("PUT", f"/api/leads/{uuid.uuid4()}"),
    ("DELETE", f"/api/leads/{uuid.uuid4()}"), ("POST", f"/api/leads/{uuid.uuid4()}/close"), ("GET", f"/api/leads/{uuid.uuid4()}/activities"),
    ("GET", "/api/dashboard"), ("GET", "/api/activities"), ("GET", "/api/workspace"), ("GET", "/api/auth/me"), ("POST", "/api/auth/logout"), ("POST", "/api/auth/password"),
])
def test_private_routes_need_a_session(anonymous_client, method, path):
    assert anonymous_client.request(method, path, json=LEAD if path.startswith("/api/leads") else {"currentPassword": "x", "newPassword": "a long passphrase"}).status_code == 401


def test_other_workspaces_cannot_see_or_change_a_lead(client, other_client):
    lead_id = add_lead(client).json()["id"]
    path = f"/api/leads/{lead_id}"
    responses = [
        other_client.get(path), other_client.put(path, json=LEAD), other_client.delete(path),
        other_client.post(f"{path}/close", json={}), other_client.get(f"{path}/activities"),
    ]
    assert [response.status_code for response in responses] == [404] * 5
    assert other_client.get("/api/leads").json()["total"] == 0
    assert other_client.get("/api/activities").json() == []
    assert other_client.get("/api/dashboard").json()["totalLeads"] == 0
    assert client.get(path).json()["crmStage"] == "new-lead"


def test_saves_the_scope_and_maps_link(client):
    lead = add_lead(client, auditScope="local", mapsUrl="https://maps.app.goo.gl/abc").json()
    assert (lead["auditScope"], lead["mapsUrl"], lead["source"]) == ("local", "https://maps.app.goo.gl/abc", "manual")
    for changes in ({"auditScope": "social"}, {"mapsUrl": "https://google.com.evil.example/maps"}, {"mapsUrl": "https://example.com/maps"}):
        assert add_lead(client, **changes).status_code == 422


def test_priority_matches_the_documented_formula():
    assert calculate_priority("1", "Denver", overall_score=80, coverage=90, local_presence=100)[0] == 66
    assert calculate_priority("", "")[0] == 30
