import base64
import uuid

import pytest

pytestmark = pytest.mark.usefixtures("public_dns")

SETTINGS = {
    "agencyName": "Morgan Studio", "brandColor": "#112233", "logoDataUrl": "", "contactEmail": "hello@agency.com", "phone": "", "website": "",
    "location": "", "bookingUrl": "https://calendly.com/morgan/review", "fullName": "Alex M", "timeZone": "Asia/Karachi",
}
FORM = {
    "formName": "Main form", "heading": "Request a review", "description": "Tell us about your business.", "auditScope": "local",
    "requireContactName": False, "showPhone": False, "showLocation": True, "showMapsUrl": False,
}
SUBMISSION = {"businessName": "Cedar", "website": "https://example.com", "email": "taylor@cedar.com"}


def logo(kind: str, content: bytes) -> str:
    return f"data:image/{kind};base64,{base64.b64encode(content).decode()}"


@pytest.fixture
def form_path(client):
    client.put("/api/workspace/lead-form", json=FORM)
    form = client.put("/api/workspace/lead-form/publication", json={"isPublished": True}).json()
    return f"/api/public/forms/{form['id']}"


def test_saves_settings_for_this_workspace_only(client, other_client):
    settings = {**SETTINGS, "logoDataUrl": logo("png", b"\x89PNG\r\n\x1a\n123")}
    assert client.put("/api/workspace/settings", json=settings).status_code == 200
    assert client.get("/api/workspace").json()["settings"] == settings
    assert other_client.get("/api/workspace").json()["settings"]["agencyName"] == "Other Agency"


@pytest.mark.parametrize("changes", [
    {"agencyName": ""}, {"brandColor": "red"}, {"timeZone": "Mars/Base"}, {"website": "javascript:alert(1)"},
    {"bookingUrl": "https://calendly.com.evil.example/a/b"}, {"bookingUrl": "http://calendly.com/a/b"}, {"bookingUrl": "https://calendly.com/a"},
    {"logoDataUrl": "https://example.com/logo.png"}, {"logoDataUrl": logo("svg+xml", b"<svg/>")}, {"logoDataUrl": logo("png", b"<script>")},
    {"logoDataUrl": logo("png", b"\x89PNG\r\n\x1a\n" + b"0" * 2 * 1024 * 1024)},
])
def test_rejects_unsafe_settings(client, changes):
    assert client.put("/api/workspace/settings", json={**SETTINGS, **changes}).status_code == 422


def test_a_form_is_public_only_while_published(client, form_path):
    public = client.get(form_path).json()
    assert (public["heading"], public["agencyName"], public["auditScope"]) == ("Request a review", "Morgan Studio", "local")
    assert "formName" not in public
    client.put("/api/workspace/lead-form/publication", json={"isPublished": False})
    assert client.get(form_path).status_code == 404
    assert client.post(f"{form_path}/submissions", json=SUBMISSION).status_code == 404
    assert client.get(f"/api/public/forms/{uuid.uuid4()}").status_code == 404


def test_a_submission_becomes_a_lead_in_the_right_workspace(client, other_client, anonymous_client, form_path):
    submission = {**SUBMISSION, "phone": "hidden field", "location": "Austin", "auditScope": "all"}
    response = anonymous_client.post(f"{form_path}/submissions", json=submission)
    assert (response.status_code, response.json()) == (201, {"status": "received"})
    [lead] = client.get("/api/leads").json()["items"]
    assert (lead["source"], lead["auditScope"], lead["phone"], lead["location"]) == ("hosted-form", "local", "", "Austin")
    assert client.get("/api/activities").json()[0]["actor"] == "system"
    assert other_client.get("/api/leads").json()["total"] == 0


def test_submissions_are_validated_and_limited(client, form_path):
    path = f"{form_path}/submissions"
    assert client.post(path, json={**SUBMISSION, "website": "https://internal.example.com"}).status_code == 422
    assert client.post(path, json={**SUBMISSION, "email": "invalid"}).status_code == 422
    assert client.post(path, json={**SUBMISSION, "faxNumber": "spam"}).status_code == 201
    assert client.get("/api/leads").json()["total"] == 0
    client.put("/api/workspace/lead-form", json={**FORM, "requireContactName": True})
    assert client.post(path, json=SUBMISSION).status_code == 422
    assert [client.post(path, json={**SUBMISSION, "contactName": "Taylor"}).status_code for _ in range(8)] == [201] * 7 + [429]


def test_large_requests_are_rejected(client):
    assert client.put("/api/workspace/settings", content=b"0" * (4 * 1024 * 1024 + 1)).status_code == 413
