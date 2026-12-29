import asyncio
import json

import httpx
import pytest

from app.audits.google import Place, PlacesClient, ServiceUnavailable
from app.audits.local import Business, LocalSeoAuditor, best_match, position_in
from app.audits.module import AuditOutput
from app.audits.visit import visit_page
from tests.test_technical_audit import GOOD_PAGE, GOOD_SITE, SITE, make_fetcher, no_browser

DATA = '{"@type": "Bakery", "name": "Shop Example", "address": {"streetAddress": "12 Main Street"}, "telephone": "(303) 555-0148"}'
PAGE = GOOD_PAGE.replace('{"@type": ["Bakery"], "name": "Shop Example"}', DATA)
LISTING = {
    "displayName": {"text": "Shop Example"}, "formattedAddress": "12 Main St, Denver, CO 80202, USA", "internationalPhoneNumber": "+1 303-555-0148",
    "websiteUri": "http://www.shop.example/", "googleMapsUri": "https://maps.google.com/?cid=1", "rating": 4.6, "userRatingCount": 31, "primaryType": "bakery",
}
BUSINESS = Business("Shop Example LLC", "Denver")


def places(answer, requests=None):
    def respond(request):
        if requests is not None:
            requests.append(request)
        return answer if isinstance(answer, httpx.Response) else httpx.Response(200, json={"places": answer} if answer else {})

    return PlacesClient("secret-key", httpx.MockTransport(respond))


def audit(answer=(LISTING,), business=BUSINESS, page=PAGE, routes=None, requests=None, has_key=True):
    async def run():
        fetcher = make_fetcher({**GOOD_SITE, SITE: (200, page), **(routes or {})})
        output = AuditOutput()
        client = places(answer if isinstance(answer, httpx.Response) else list(answer), requests) if has_key else None
        await LocalSeoAuditor(output, fetcher, await visit_page(fetcher, SITE, no_browser), business, client).run()
        return output.results

    return asyncio.run(run())


def states(results):
    return [results[f"LS-0{number}"].state for number in range(1, 7)]


def test_a_complete_listing_passes_every_check():
    requests = []
    assert states(audit(requests=requests)) == ["passed"] * 6
    [request] = requests
    assert json.loads(request.content)["textQuery"] == "Shop Example LLC Denver"
    assert request.headers["x-goog-api-key"] == "secret-key" and "secret-key" not in str(request.url)


def test_missing_location_makes_no_request():
    requests = []
    results = audit(business=Business("Shop Example", ""), requests=requests)
    assert states(results) == ["warning", *["inapplicable"] * 4, "passed"] and not requests


def test_no_listing_and_api_problems_are_different():
    assert states(audit(answer=())) == ["failed", *["inapplicable"] * 4, "passed"]
    for status in (403, 429, 500):
        results = audit(answer=httpx.Response(status, json={"error": {"message": "secret-key"}}))
        assert states(results) == [*["not-checked"] * 5, "passed"]
        assert "secret-key" not in results["LS-01"].observed
    assert states(audit(has_key=False)) == [*["not-checked"] * 5, "passed"]


@pytest.mark.parametrize("change, code, state", [
    ({"rating": 3.4}, "LS-04", "warning"), ({"rating": 2.9}, "LS-04", "failed"), ({"rating": None}, "LS-04", "inapplicable"),
    ({"userRatingCount": 5}, "LS-05", "warning"), ({"userRatingCount": 0}, "LS-05", "failed"), ({"primaryType": ""}, "LS-03", "warning"),
    ({"internationalPhoneNumber": "+1 303-555-9999"}, "LS-02", "warning"),
    ({"internationalPhoneNumber": "+1 303-555-9999", "formattedAddress": "80 Oak Ave, Denver"}, "LS-02", "failed"),
    ({"internationalPhoneNumber": None, "nationalPhoneNumber": "(303) 555-0148", "formattedAddress": ""}, "LS-02", "passed"),
])
def test_listing_rules(change, code, state):
    assert audit(answer=[{**LISTING, **change}])[code].state == state


def test_details_on_the_contact_page_count():
    contact = "<html><body><p>Shop Example, 12 Main Street, call 303.555.0148</p></body></html>"
    assert audit(page=GOOD_PAGE)["LS-02"].state == "failed"
    assert audit(page=GOOD_PAGE, routes={f"{SITE}contact": (200, contact)})["LS-02"].state == "passed"


@pytest.mark.parametrize("old, new, state", [
    (', "telephone": "(303) 555-0148"', "", "warning"), ('"Bakery"', '"Organization"', "failed"),
])
def test_local_business_markup(old, new, state):
    assert audit(page=PAGE.replace(old, new))["LS-06"].state == state


def test_the_best_listing_is_the_same_business():
    same = Place("Shop Example Bakery", website="https://shop.example/menu")
    other = Place("Shop Example", website="https://shop-example-paris.example/")
    assert best_match([other, same], "Shop Example", SITE) is same
    assert best_match([Place("Main Street Dentist")], "Shop Example", SITE) is None
    assert best_match([Place("Bäckerei Müller")], "BÄCKEREI MÜLLER GmbH", SITE)
    assert best_match([Place("Shop Sample", website="https://sample.example/")], "Shop Example", SITE) is None


def test_a_maps_link_can_replace_the_location():
    link = "https://www.google.com/maps/place/Shop/@39.7392,-104.9903,17z/data=!3d39.7401!4d-104.9911"
    assert position_in(link) == (39.7401, -104.9911)
    assert position_in("https://www.google.com/maps/place/Shop") is None
    requests = []
    short = "https://maps.app.goo.gl/abc"
    assert states(audit(business=Business("Shop Example", "", short), routes={short: (302, "", {"location": link})}, requests=requests))[0] == "passed"
    assert json.loads(requests[0].content)["locationBias"]["circle"]["center"] == {"latitude": 39.7401, "longitude": -104.9911}


def test_a_blocked_website_still_shows_its_listing():
    async def run():
        fetcher = make_fetcher({SITE: (403, "")})
        output = AuditOutput()
        await LocalSeoAuditor(output, fetcher, await visit_page(fetcher, SITE, no_browser), BUSINESS, places([LISTING])).run()
        return output.results

    assert states(asyncio.run(run())) == ["passed", "not-checked", "passed", "passed", "passed", "not-checked"]


def test_a_slow_service_is_reported():
    def respond(_):
        raise httpx.ReadTimeout("slow")

    with pytest.raises(ServiceUnavailable, match="in time"):
        asyncio.run(PlacesClient("key", httpx.MockTransport(respond)).search("x"))
