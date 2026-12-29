import asyncio
import uuid
from datetime import UTC, datetime, timedelta

import httpx
import pytest

from app.audits.google import Place
from app.audits.module import AuditOutput, CheckResult, Verification
from app.audits.runner import AuditRunner
from app.audits.service import claim_next_audit, fail_stopped_audits, finish_audit
from app.core.config import get_settings
from app.models import Audit, AuditEvidence, Lead
from app.worker import create_runner, run_audit
from tests.test_leads import LEAD, add_lead
from tests.test_technical_audit import GOOD_SITE, make_fetcher, no_browser

pytestmark = pytest.mark.usefixtures("public_dns")
EXAMPLE_SITE = {url.replace("shop.example", "example.com"): (answer[0], str(answer[1]).replace("shop.example", "example.com"), *answer[2:])
                for url, answer in GOOD_SITE.items()}


def run_with(audit, fetcher, settings=None, **services):
    run_audit(audit, settings or get_settings(), AuditRunner(fetcher, no_browser, "test-bot", **services), fetcher)


def run_queued(database, site=EXAMPLE_SITE, **services):
    audit = claim_next_audit(database)
    run_with(audit, make_fetcher(site), **services)
    database.expire_all()
    return database.get(Audit, audit.id)


def activity_types(client, lead_id):
    return [activity["activityType"] for activity in client.get(f"/api/leads/{lead_id}/activities").json()]


def test_a_technical_audit_runs_from_queue_to_result(client, database):
    lead = add_lead(client, auditScope="technical", runAudit=True, phone="1", location="Denver").json()
    [queued] = client.get("/api/audits").json()
    assert (queued["status"], queued["modules"][0]["status"], queued["modules"][0]["total"]) == ("queued", "queued", 10)
    run_queued(database)
    [audit] = client.get(f"/api/leads/{lead['id']}/audits").json()
    [module] = audit["modules"]
    assert (audit["status"], module["score"], module["coverage"], module["findings"], audit["scoringVersion"]) == ("completed", 100, 100, [], "1.0")
    assert all(check["observedValue"] for check in module["checks"])
    assert "observedValue" not in client.get("/api/audits").json()[0]["modules"][0]["checks"][0]
    # 0.4 x 0 + 0.2 x 100 + 0.2 x 50 + 0.2 x 100
    updated = client.get(f"/api/leads/{lead['id']}").json()
    assert (updated["priority"], updated["crmStage"]) == (50, "new-lead")
    assert activity_types(client, lead["id"]) == ["audit_completed", "audit_queued", "lead_created"]


class FakePlaces:
    def __init__(self, *places):
        self.places = list(places)

    async def search(self, text, position=None):
        return self.places


def test_all_modules_run_and_missing_services_are_not_checked(client, database):
    lead = add_lead(client, runAudit=True, location="Denver").json()
    run_queued(database, {**EXAMPLE_SITE, "https://example.com/menu": (404, "")})
    [audit] = client.get(f"/api/leads/{lead['id']}/audits").json()
    technical, local, optimization = audit["modules"]
    assert (audit["status"], technical["status"], local["status"], optimization["status"]) == ("partial", "completed", "partial", "partial")
    assert technical["findings"][0]["code"] == "TS-10" and "menu" in technical["findings"][0]["evidence"]["observedValue"]
    assert audit["category"] == {"name": "Other", "source": "general"}
    local_states = {check["code"]: check["state"] for check in local["checks"]}
    assert (local_states["LS-01"], local_states["LS-06"]) == ("not-checked", "warning")
    row = database.query(Audit).one()
    assert (row.local_seo_score, row.website_opt_status) == (50, "partial")
    assert row.overall_score == round((row.technical_seo_score + row.local_seo_score + row.website_opt_score) / 3)


def test_a_matching_listing_raises_the_priority(client, database):
    place = Place("Evergreen Plumbing", rating=4.6, review_count=31, category="Plumber")
    for places, presence in ((FakePlaces(place), 100), (FakePlaces(), 0)):
        lead = add_lead(client, auditScope="local", location="Denver", runAudit=True).json()
        run_queued(database, places=places)
        assert client.get(f"/api/leads/{lead['id']}").json()["priorityBreakdown"]["localPresence"]["value"] == presence


def test_listing_lookups_stop_at_the_daily_limit():
    from app.audits.google import ServiceUnavailable

    requests = []
    settings = get_settings().model_copy(update={"google_api_key": "key", "google_places_daily_limit": 2})
    transport = httpx.MockTransport(lambda request: requests.append(request) or httpx.Response(200, json={}))
    for attempt in range(3):  # each audit has its own client, and all share the count
        places = create_runner(settings, make_fetcher({}))._places
        places._transport = transport
        if attempt < 2:
            asyncio.run(places.search("Cafe"))
        else:
            with pytest.raises(ServiceUnavailable, match="limit"):
                asyncio.run(places.search("Cafe"))
    assert len(requests) == 2


def test_one_failing_module_does_not_stop_the_others(client, database):
    class BrokenPlaces:
        async def search(self, *_):
            raise RuntimeError("bug")

    lead = add_lead(client, runAudit=True, location="Denver").json()
    run_queued(database, places=BrokenPlaces())
    [audit] = client.get(f"/api/leads/{lead['id']}/audits").json()
    assert (audit["status"], audit["modules"][0]["score"]) == ("partial", 100)


def test_verified_elements_are_stored_beside_the_result(client, database):
    lead = add_lead(client, auditScope="optimization", runAudit=True).json()
    audit = claim_next_audit(database)
    finish_audit(database, audit.id, AuditOutput(
        {"WO-06": CheckResult("passed", "Found", "https://example.com/")},
        [Verification("WO-06", f"link[{index}]", "Call", "passed", "is a phone link", "tel:+15550100") for index in range(2)],
    ))
    assert database.query(AuditEvidence).filter_by(source_type="verification").count() == 2
    [module] = client.get(f"/api/leads/{lead['id']}/audits").json()[0]["modules"]
    assert (module["checked"], module["total"]) == (1, 7)


def test_modules_added_after_an_audit_are_shown_as_not_checked(client, database):
    lead = add_lead(client, runAudit=True).json()
    run_queued(database)
    database.query(AuditEvidence).filter(AuditEvidence.module_name != "technical").delete()
    database.commit()
    modules = client.get(f"/api/leads/{lead['id']}/audits").json()[0]["modules"]
    assert [module["status"] for module in modules] == ["completed", "not-checked", "not-checked"]


def test_a_blocked_website_fails_with_a_reason_and_can_be_retried(client, database):
    lead = add_lead(client, auditScope="technical", runAudit=True).json()
    failed = run_queued(database, {"https://example.com/": (403, "")})
    assert (failed.status, failed.overall_score, failed.overall_coverage) == ("failed", None, 0)
    retry = client.post(f"/api/audits/{failed.id}/retry")
    assert retry.status_code == 201 and retry.json()["retryOf"] == str(failed.id)
    assert client.post(f"/api/audits/{failed.id}/retry").status_code == 409
    assert client.get(f"/api/leads/{lead['id']}").json()["priority"] == 30  # a failed audit changes nothing


def test_only_one_active_audit_for_each_lead(client, database):
    lead_id = add_lead(client, runAudit=True).json()["id"]
    response = client.put(f"/api/leads/{lead_id}", json={**LEAD, "phone": "5", "runAudit": True})
    assert response.status_code == 409
    assert client.get(f"/api/leads/{lead_id}").json()["phone"] == ""  # nothing is saved
    run_queued(database)
    updated = client.put(f"/api/leads/{lead_id}", json={**LEAD, "manualCategory": "Clinic", "runAudit": True})
    assert updated.status_code == 200 and updated.json()["manualCategory"] == "Clinic"
    assert client.get("/api/audits").json()[0]["category"] == {"name": "Clinic", "source": "manual"}
    assert activity_types(client, lead_id)[:2] == ["audit_queued", "category_changed"]


def test_deleting_a_lead_during_its_audit_is_safe(client, database):
    lead_id = add_lead(client, runAudit=True).json()["id"]
    audit = claim_next_audit(database)
    database.refresh(audit)
    database.expunge(audit)  # the worker keeps its copy after the row is gone
    assert client.delete(f"/api/leads/{lead_id}").status_code == 204
    run_with(audit, make_fetcher(EXAMPLE_SITE))
    assert database.query(AuditEvidence).count() == 0


def test_a_stopped_worker_does_not_leave_an_audit_running(client, database):
    add_lead(client, runAudit=True)
    audit = claim_next_audit(database)
    fail_stopped_audits(database, 300)
    assert database.get(Audit, audit.id, populate_existing=True).status == "running"
    audit.started_at = datetime.now(UTC) - timedelta(minutes=10)
    database.commit()
    fail_stopped_audits(database, 300)
    assert database.get(Audit, audit.id, populate_existing=True).status == "failed"
    finish_audit(database, audit.id, AuditOutput({"TS-01": CheckResult("passed", "late", "x")}))  # a late result is ignored
    assert database.get(Audit, audit.id, populate_existing=True).status == "failed"


def test_time_limit_keeps_finished_checks(client, database, monkeypatch):
    add_lead(client, auditScope="technical", runAudit=True)
    original = make_fetcher(EXAMPLE_SITE)
    fetch = original.fetch

    async def slow_fetch(url, **options):
        if url.endswith("/menu"):
            await asyncio.sleep(30)
        return await fetch(url, **options)

    original.fetch = slow_fetch
    audit = claim_next_audit(database)
    run_with(audit, original, get_settings().model_copy(update={"audit_time_limit_seconds": 1}))
    database.expire_all()
    states = {row.check_code: row.check_state for row in database.query(AuditEvidence)}
    assert (states["TS-10"], states["TS-01"], database.get(Audit, audit.id).status) == ("not-checked", "passed", "partial")


def test_website_text_is_stored_safely(client, database):
    add_lead(client, auditScope="technical", runAudit=True)
    audit = claim_next_audit(database)
    finish_audit(database, audit.id, AuditOutput({"TS-01": CheckResult("passed", "a\x00b\ud800" + "x" * 900, "https://example.com/")}))
    row = database.query(AuditEvidence).filter_by(check_code="TS-01").one()
    assert row.measured_value.startswith("a b ") and len(row.measured_value) == 600


def test_queue_order_and_empty_queue(client, database):
    first = add_lead(client, runAudit=True).json()["id"]
    add_lead(client, runAudit=True)
    assert str(claim_next_audit(database).lead_id) == first
    assert claim_next_audit(database) and claim_next_audit(database) is None


def test_public_form_requests_are_audited(client, database):
    form = client.put("/api/workspace/lead-form/publication", json={"isPublished": True}).json()
    body = {"businessName": "Cafe", "website": "https://example.com", "email": "a@example.com", "contactName": "Pat"}
    assert client.post(f"/api/public/forms/{form['id']}/submissions", json=body).status_code == 201
    assert database.query(Audit).count() == 1


def test_audits_belong_to_one_workspace(client, other_client, database, anonymous_client):
    lead_id = add_lead(client, runAudit=True).json()["id"]
    audit = run_queued(database)
    assert other_client.get("/api/audits").json() == [] and other_client.get(f"/api/leads/{lead_id}/audits").json() == []
    assert other_client.post(f"/api/audits/{audit.id}/retry").status_code == 404
    assert client.post(f"/api/audits/{uuid.uuid4()}/retry").status_code == 404
