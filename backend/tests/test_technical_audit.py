import asyncio
import gzip
import re
from pathlib import Path

import httpx
import pytest

from app.audits.checks import CATALOGUE, SCORING_VERSION
from app.audits.fetcher import MAX_BODY_BYTES, FetchFailed, PinnedTransport, SafeFetcher, TooManyRedirects
from app.audits.browser import BrowserUnavailable, RenderedPage
from app.audits.findings import FINDINGS
from app.audits.module import AuditOutput
from app.audits.robots import parse_robots
from app.audits.scoring import score_checks
from app.audits.technical import TechnicalSeoAuditor
from app.audits.visit import visit_page

SITE = "https://shop.example/"
PUBLIC_IP = "93.184.215.14"
GOOD_PAGE = """<!doctype html><html><head><title>Shop Example, fresh bread in Denver</title>
<meta name="Description" content="Shop Example bakes fresh bread in Denver every morning. Order online or visit our bakery today.">
<link rel="canonical" href="https://shop.example/">
<script type="application/ld+json">{"@graph": [{"@type": ["Bakery"], "name": "Shop Example"}]}</script></head>
<body><h1>Fresh bread</h1><h2>Menu</h2><h3>Rolls</h3><h2>Visit</h2>
<a href="/menu">Menu</a><a href="/about#team">About</a><a href="/contact">Contact</a><a href="/logout">Log out</a><a href="mailto:a@b.co">Mail</a></body></html>"""


class NoWaiting:
    """Stands in for Redis, so tests do not wait one second between requests."""

    def set(self, *_, **__):
        return True


def make_fetcher(routes, addresses=None, requests=None):
    def respond(request):
        if requests is not None:
            requests.append(request)
        url = str(request.url.copy_with(host=request.headers["host"]))
        answer = routes.get(url, (404, "Not found"))
        if isinstance(answer, Exception):
            raise answer
        if callable(answer):
            return answer(request)
        status, content, *headers = answer
        return httpx.Response(status, content=content, headers={"content-type": "text/html", **(headers[0] if headers else {})})

    resolver = lambda hostname: (addresses or {}).get(hostname, [PUBLIC_IP])
    return SafeFetcher(NoWaiting(), "Test-Bot/1.0", PinnedTransport(resolver, httpx.MockTransport(respond)))


TEXT = {"content-type": "text/plain"}
XML = {"content-type": "application/xml"}
GOOD_SITE = {
    SITE: (200, GOOD_PAGE),
    f"{SITE}robots.txt": (200, f"User-agent: *\nDisallow: /admin\nSitemap: {SITE}map.xml", TEXT),
    f"{SITE}map.xml": (200, '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', XML),
    f"{SITE}menu": (200, "ok"), f"{SITE}about": (200, "ok"), f"{SITE}contact": (200, "ok"),
}


async def no_browser(_):
    raise BrowserUnavailable("No browser is installed.")


def audit(changes=None, requests=None, render=no_browser):
    async def run():
        fetcher = make_fetcher({**GOOD_SITE, **(changes or {})}, requests=requests)
        visit = await visit_page(fetcher, SITE, render)
        output = AuditOutput(failure=visit.blocked_reason)
        await TechnicalSeoAuditor(output, fetcher, visit, "test-bot").run()
        return output

    return asyncio.run(run())


def states(auditor):
    return {code: result.state for code, result in auditor.results.items()}


def page(old, new):
    assert old in GOOD_PAGE
    return {SITE: (200, GOOD_PAGE.replace(old, new))}


def test_a_good_website_passes_every_check():
    requests = []
    auditor = audit(requests=requests)
    assert states(auditor) == {check.code: "passed" for check in CATALOGUE if check.module == "technical"}
    assert not any("logout" in str(request.url) for request in requests)


@pytest.mark.parametrize("changes, code, state", [
    (page("<title>Shop Example, fresh bread in Denver</title>", "<svg><title>Icon</title></svg>"), "TS-01", "failed"),
    (page("Shop Example, fresh bread in Denver", "Shop"), "TS-01", "warning"),
    (page('name="Description"', 'name="other"'), "TS-02", "failed"),
    (page("<h1>Fresh bread</h1>", ""), "TS-03", "failed"),
    (page("<h2>Menu</h2>", "<h1>Menu</h1>"), "TS-03", "warning"),
    (page("<h2>Menu</h2>", ""), "TS-04", "warning"),
    (page('href="https://shop.example/"', 'href="https://other.example/"'), "TS-06", "failed"),
    (page('href="https://shop.example/"', 'href="/missing"'), "TS-06", "failed"),
    (page('href="https://shop.example/"', 'href="https://www.shop.example/"'), "TS-06", "failed"),
    (page('<link rel="canonical" href="https://shop.example/">', ""), "TS-06", "warning"),
    ({f"{SITE}robots.txt": (200, "User-agent: *\nDisallow: /", TEXT)}, "TS-07", "failed"),
    ({f"{SITE}robots.txt": (404, "")}, "TS-07", "warning"),
    ({f"{SITE}robots.txt": (200, GOOD_PAGE)}, "TS-07", "warning"),
    ({f"{SITE}robots.txt": (500, "")}, "TS-07", "not-checked"),
    ({f"{SITE}map.xml": (200, "<urlset><broken>", XML)}, "TS-08", "failed"),
    ({f"{SITE}map.xml": (200, '<!DOCTYPE x [<!ENTITY a SYSTEM "file:///c:/windows/win.ini">]><html>&a;</html>', XML)}, "TS-08", "failed"),
    ({f"{SITE}map.xml": (200, gzip.compress(b"<sitemapindex/>"), {"content-type": "application/gzip"})}, "TS-08", "passed"),
    ({f"{SITE}robots.txt": (404, "")}, "TS-08", "warning"),
    (page('"Bakery"', '"WebSite"'), "TS-09", "warning"),
    (page('{"@graph"', '{{"@graph"'), "TS-09", "warning"),
    ({f"{SITE}menu": (404, "")}, "TS-10", "failed"),
    ({f"{SITE}menu": (403, "")}, "TS-10", "passed"),
    (page('<a href="/menu">Menu</a><a href="/about#team">About</a>', ""), "TS-10", "warning"),
])
def test_reports_each_problem(changes, code, state):
    auditor = audit(changes)
    assert auditor.results[code].state == state, auditor.results[code]


def test_every_problem_has_a_plain_text_finding():
    rules = {("TS-01", "failed"), ("TS-01", "warning"), ("TS-05", "failed"), ("TS-05", "warning"), ("TS-07", "failed"), ("TS-10", "failed"), ("TS-10", "warning")}
    assert rules <= FINDINGS.keys()
    assert {code for code, _ in FINDINGS} == {check.code for check in CATALOGUE}


def test_redirects_are_counted():
    def chain(count):
        hops = {SITE: (301, "", {"location": "/hop1"})}
        hops |= {f"{SITE}hop{number}": (302, "", {"location": f"/hop{number + 1}"}) for number in range(1, count)}
        return hops | {f"{SITE}hop{count}": (200, GOOD_PAGE)}

    assert [audit(chain(count)).results["TS-05"].state for count in (2, 3, 6)] == ["passed", "warning", "failed"]


def test_an_error_page_is_not_checked_for_content():
    auditor = audit({SITE: (404, GOOD_PAGE)})
    assert states(auditor)["TS-05"] == "failed"
    assert states(auditor)["TS-01"] == "not-checked"
    assert states(auditor)["TS-07"] == "passed"


@pytest.mark.parametrize("answer", [(403, ""), (405, ""), (202, "", {"x-amzn-waf-action": "challenge"}), (429, ""), (503, ""), httpx.ConnectError("refused"), httpx.ReadTimeout("slow")])
def test_an_unreachable_or_blocking_website_makes_no_claims(answer):
    auditor = audit({SITE: answer})
    assert auditor.failure and set(states(auditor).values()) == {"not-checked"}


def test_javascript_and_challenge_pages_are_not_judged():
    app_shell = '<html><head><title>App</title></head><body><div id="root"></div><script src="/app.js"></script></body></html>'
    challenge = "<html><head><title>Just a moment...</title></head><body>Checking</body></html>"
    for content in (app_shell, challenge):
        assert states(audit({SITE: (200, content)}))["TS-03"] == "not-checked"


def test_a_javascript_page_is_checked_after_the_browser_opened_it():
    async def render(url):
        return RenderedPage(url, 200, GOOD_PAGE.replace("Fresh bread</h1>", "Café</h1>"), 1000, True, ())

    app_shell = '<html><body><div id="root"></div><script src="/app.js"></script></body></html>'
    assert set(states(audit({SITE: (200, app_shell, {"content-type": "text/html; charset=latin-1"})}, render=render)).values()) == {"passed"}


def test_a_short_page_with_a_script_is_still_checked():
    content = "<html><head><title>Example</title></head><body><h1>Example</h1><p>Short.</p><script src='/x.js'></script></body></html>"
    assert states(audit({SITE: (200, content)}))["TS-03"] == "passed"


def test_private_addresses_are_blocked_on_every_request():
    for address in ("127.0.0.1", "10.0.0.8", "169.254.169.254", "100.64.0.1", "::1", "::ffff:127.0.0.1", "fd00::1"):
        requests = []
        fetcher = make_fetcher(GOOD_SITE, {"shop.example": [PUBLIC_IP, address]}, requests)
        with pytest.raises(FetchFailed):
            asyncio.run(fetcher.fetch(SITE))
        assert not requests


@pytest.mark.parametrize("target", ["http://internal.example/", "http://169.254.169.254/latest", "file:///etc/passwd", "http://shop.example:6379/", "http://a:b@shop.example/"])
def test_redirect_targets_are_checked_again(target):
    requests = []
    fetcher = make_fetcher({SITE: (302, "", {"location": target})}, {"internal.example": ["10.0.0.5"], "169.254.169.254": ["169.254.169.254"]}, requests)
    with pytest.raises(FetchFailed):
        asyncio.run(fetcher.fetch(SITE))
    assert len(requests) == 1


def test_connects_to_the_checked_address_with_the_original_name():
    requests = []
    asyncio.run(make_fetcher(GOOD_SITE, requests=requests).fetch(SITE))
    [request] = requests
    assert (request.url.host, request.headers["host"], request.extensions["sni_hostname"]) == (PUBLIC_IP, "shop.example", "shop.example")
    assert request.headers["user-agent"] == "Test-Bot/1.0"


def test_dns_rebinding_cannot_change_the_address():
    answers = iter([[PUBLIC_IP], ["127.0.0.1"]])
    requests = []
    respond = lambda request: requests.append(request) or httpx.Response(200, content="ok")
    fetcher = SafeFetcher(NoWaiting(), "Test-Bot/1.0", PinnedTransport(lambda _: next(answers), httpx.MockTransport(respond)))
    asyncio.run(fetcher.fetch(SITE))
    with pytest.raises(FetchFailed):
        asyncio.run(fetcher.fetch(SITE))
    assert [request.url.host for request in requests] == [PUBLIC_IP]


def test_large_and_compressed_responses_are_limited():
    bomb = gzip.compress(b"0" * (MAX_BODY_BYTES + 1))
    fetcher = make_fetcher({SITE: (200, bomb, {"content-encoding": "gzip"})})
    with pytest.raises(FetchFailed, match="5 MB"):
        asyncio.run(fetcher.fetch(SITE))


def test_redirect_loops_stop():
    with pytest.raises(TooManyRedirects):
        asyncio.run(make_fetcher({SITE: (302, "", {"location": SITE})}).fetch(SITE))


@pytest.mark.parametrize("rules, path, allowed", [
    ("Disallow: /", "/", False), ("Disallow:", "/", True), ("Disallow: /\nAllow: /$", "/", True), ("Disallow: /*.pdf$", "/a.pdf", False),
    ("Disallow: /*.pdf$", "/a.pdfx", True), ("Disallow: /a*b*c", "/a1b2c3", False), ("Disallow: /shop\nAllow: /shop/open", "/shop/open/1", True),
])
def test_robots_rules(rules, path, allowed):
    assert parse_robots(f"User-Agent: *\n{rules}".encode()).allows(path) is allowed


def test_robots_groups():
    robots = parse_robots(b"User-agent: a\nUser-agent: Test-Bot\nDisallow: /x\n\nUser-agent: *\nDisallow: /y")
    assert (robots.allows("/x", "test-bot"), robots.allows("/y", "test-bot"), robots.allows("/x"), robots.allows("/y")) == (False, True, True, False)


def test_scores_follow_the_documented_formula():
    result = score_checks([("TS-01", "failed"), ("TS-02", "warning"), ("TS-05", "passed"), ("TS-04", "inapplicable"), ("TS-10", "not-checked")])
    assert (result.status, result.score, result.coverage, result.checked, result.total) == ("partial", 50, 75, 3, 4)
    empty = score_checks([("TS-01", "not-checked")])
    assert (empty.status, empty.score, empty.coverage) == ("failed", None, 0)


def test_frontend_uses_the_same_catalogue():
    source = (Path(__file__).parents[2] / "frontend/src/constants/audit-checks.ts").read_text(encoding="utf-8")
    listed = re.findall(r"code: '([\w-]+)', module: '(\w+)'.*?weight: (\d)(?:, categories: \[(.*?)\])?", source)
    assert [(code, module, int(weight), tuple(re.findall(r"'(.*?)'", categories))) for code, module, weight, categories in listed] == [
        (check.code, check.module, check.weight, check.categories) for check in CATALOGUE
    ]
    assert f"scoringConfigVersion = '{SCORING_VERSION}'" in source
