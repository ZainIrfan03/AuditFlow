import asyncio

import httpx
import pytest

from app.audits.browser import PageElement, RenderedPage, to_elements
from app.audits.conversion import find_candidates
from app.audits.fetcher import FetchFailed
from app.audits.google import PageSpeedClient
from app.audits.module import AuditOutput
from app.audits.optimization import MEGABYTE, WebsiteOptimizationAuditor
from app.audits.visit import visit_page
from tests.test_technical_audit import GOOD_PAGE, SITE, make_fetcher

PAGE = GOOD_PAGE.replace("<head>", '<head><meta name="viewport" content="width=device-width, initial-scale=1">')
HTTP_SITE = SITE.replace("https", "http")
ROUTES = {SITE: (200, PAGE), HTTP_SITE: (301, "", {"location": SITE}), f"{SITE}contact": (200, "ok"), f"{SITE}book": (200, "ok"), f"{SITE}cart": (200, "ok")}


def element(kind="link", text="", href="", **changes):
    values = dict(ref=f"{kind}[0]", hint="", fields=(), visible=True, enabled=True, handled=True)
    return PageElement(kind=kind, text=text, href=href, **{**values, **changes})


PHONE = element(text="Call us", href="tel:+13035550148")
REVIEWS = element("block", "“The best bread in Denver.” Sam, customer", hint="home-testimonials")


def speed(score=0.95, lcp="FAST", inp="FAST", cls="FAST", status=200):
    metrics = {"LARGEST_CONTENTFUL_PAINT_MS": lcp, "INTERACTION_TO_NEXT_PAINT": inp, "CUMULATIVE_LAYOUT_SHIFT_SCORE": cls}
    body = {"lighthouseResult": {"categories": {"performance": {"score": score}}},
            "loadingExperience": {"metrics": {name: {"category": rating} for name, rating in metrics.items() if rating}}}
    return PageSpeedClient("key", httpx.MockTransport(lambda _: httpx.Response(status, json=body)))


def audit(elements=(PHONE, REVIEWS), category=None, routes=None, pagespeed=None, weight=MEGABYTE, is_loaded=True, failure=None, page=PAGE):
    async def render(url):
        if failure:
            raise failure
        return RenderedPage(url, 200, page, weight, is_loaded, tuple(elements))

    async def run():
        fetcher = make_fetcher({**ROUTES, SITE: (200, page), **(routes or {})})
        output = AuditOutput()
        await WebsiteOptimizationAuditor(output, fetcher, await visit_page(fetcher, SITE, render), category, render, pagespeed).run()
        return output

    return asyncio.run(run())


def state(code, **options):
    return audit(**options).results[code].state


def test_a_good_page_passes_every_check():
    results = audit(pagespeed=speed()).results
    assert {code: result.state for code, result in results.items()} == {f"WO-0{number}": "passed" for number in range(1, 8)}


@pytest.mark.parametrize("client, lab, field", [
    (speed(0.89, inp="AVERAGE"), "warning", "warning"), (speed(0.49, cls="SLOW"), "failed", "failed"), (speed(lcp=None), "passed", "not-checked"),
    (speed(None), "not-checked", "passed"), (speed(status=500), "not-checked", "not-checked"), (None, "not-checked", "not-checked"),
])
def test_speed(client, lab, field):
    results = audit(pagespeed=client).results
    assert (results["WO-01"].state, results["WO-02"].state) == (lab, field)


def test_phone_layout_and_weight():
    assert state("WO-03", page=GOOD_PAGE) == "failed"
    assert [state("WO-05", weight=size * MEGABYTE) for size in (3, 4, 6)] == ["passed", "warning", "failed"]
    assert [state("WO-05", weight=size * MEGABYTE, is_loaded=False) for size in (1, 6)] == ["not-checked", "failed"]


@pytest.mark.parametrize("answer, expected", [
    ((200, PAGE), "warning"), ((301, "", {"location": f"{HTTP_SITE}home"}), "not-checked"), (httpx.ConnectError("closed"), "not-checked"),
])
def test_https(answer, expected):
    assert state("WO-04", routes={HTTP_SITE: answer}) == expected


def test_a_page_without_https_fails():
    async def run(secure):
        fetcher = make_fetcher({HTTP_SITE: (200, PAGE), SITE: secure})

        async def render(url):
            raise FetchFailed("No browser.")

        output = AuditOutput()
        await WebsiteOptimizationAuditor(output, fetcher, await visit_page(fetcher, HTTP_SITE, render), None, render, None).run()
        return output.results["WO-04"].state

    assert [asyncio.run(run(secure)) for secure in (httpx.ConnectError("closed"), (200, PAGE))] == ["failed", "warning"]


@pytest.mark.parametrize("candidate, expected", [
    (PHONE, "passed"), (element(text="Mail", href="mailto:hi@shop.example?subject=Hi"), "passed"), (element(text="Contact", href=f"{SITE}contact"), "passed"),
    (element("form", fields=("text name", "email address")), "passed"), (element(text="Call", href="tel:"), "failed"), (element(text="Mail", href="mailto:"), "failed"),
    (element(text="Contact", href=f"{SITE}gone"), "failed"), (element("form", fields=("email newsletter",)), "failed"),
    (element("form", fields=("email user", "password pass")), "failed"), (element("form", fields=("tel phone",), handled=False), "not-checked"),
    (element(text="Call", href="tel:+13035550148", visible=False), "not-checked"), (element("button", "Contact us"), "not-checked"),
    (element(text="Contact", href="#contact"), "passed"), (element(text="Contact", href="javascript:open()"), "not-checked"),
    (element(text="Contactless payment", href=f"{SITE}pay"), "failed"), (element("button", "Contact us", enabled=False), "failed"),
])
def test_contact_paths(candidate, expected):
    assert state("WO-06", elements=[candidate]) == expected


def test_booking_depends_on_the_category():
    assert "WO-08" not in audit().results and "WO-09" not in audit().results
    booking = [element(text="Book a table", href=f"{SITE}book")]
    assert state("WO-08", category="Restaurant", elements=booking) == "passed"
    assert state("WO-08", category="Restaurant", elements=[element(text="Order online", href=f"{SITE}menu", visible=False)]) == "not-checked"
    assert state("WO-08", category="Restaurant", elements=[element(text="Click here to order your cake", href=f"{SITE}book")]) == "passed"
    assert state("WO-08", category="Restaurant", elements=[element(text="Bread Book, pre-order", href=f"{SITE}book-list")]) == "failed"
    assert state("WO-08", category="Clinic", elements=[element(text="Order online", href=f"{SITE}book-list")]) == "failed"
    assert state("WO-09", category="Online Store", elements=[element("button", "Add to cart")]) == "passed"


def test_social_links_and_books_are_not_booking_options():
    links = [element(text="Facebook", href="https://www.facebook.com/shop"), element(text="Our books", href=f"{SITE}books"), element(text="Bread Book, pre-order now", href=f"{SITE}book/bread"), element(text="Famous quotes", href=f"{SITE}quotes"), element("block", "x", hint="preview")]
    assert find_candidates(links, "WO-08", "Clinic") == [] and find_candidates(links, "WO-07", None) == []
    for text, path in (("Book", "x"), ("Book a table", "x"), ("Start", "book"), ("Start", "book-online"), ("Get a quote", "x"), ("Bookings", "x")):
        assert find_candidates([element(text=text, href=f"{SITE}{path}")], "WO-08", "Clinic"), (text, path)
    assert find_candidates([element(text="Pick a time", href="https://calendly.com/shop/30min")], "WO-08", "Clinic")


def test_a_visible_copy_of_a_hidden_link_is_used():
    hidden = element(text="Call us", href=PHONE.href, visible=False)
    output = audit(elements=[hidden, PHONE])
    assert output.results["WO-06"].state == "passed" and len(output.verifications) == 1


def test_missing_reviews_are_a_warning_and_other_languages_are_not_judged():
    assert state("WO-07", elements=[PHONE]) == "warning"
    german = PAGE.replace("<html>", '<html lang="de-DE">')
    assert state("WO-07", elements=[PHONE], page=german) == "not-checked"
    assert state("WO-06", elements=[], page=german) == "failed"


def test_a_missing_browser_only_affects_its_own_checks():
    results = audit(failure=FetchFailed("No browser.")).results
    assert [results[code].state for code in ("WO-03", "WO-04", "WO-05", "WO-06", "WO-07")] == ["passed", "passed", "not-checked", "not-checked", "not-checked"]


def test_answers_from_the_page_are_not_trusted():
    assert to_elements({"a": 1}) == () and to_elements(None) == ()
    [found] = to_elements([5, {"kind": "link", "text": {"x": 1}, "visible": "yes", "fields": "abc"}])
    assert (found.text, found.visible, found.fields) == ("{'x': 1}", False, ())
