"""Opens the audited page once. Every module uses the same visit."""

from dataclasses import dataclass, replace

from app.audits.browser import Render, RenderedPage
from app.audits.fetcher import FetchedPage, FetchFailed, SafeFetcher, TooManyRedirects
from app.audits.page import HtmlPage

# The website refuses automated visitors, so its real state is unknown. No working page answers a normal
# visit with 405 or 406, but firewalls do.
REFUSED_STATUSES = {401, 403, 405, 406, 407, 429, 451, 503}


@dataclass(frozen=True)
class Visit:
    url: str
    page: FetchedPage | None = None
    html: HtmlPage | None = None
    # Why there is no HTML to check.
    problem: str = ""
    # Set when nothing can be said about the website.
    blocked_reason: str | None = None
    has_redirect_loop: bool = False
    rendered: RenderedPage | None = None


async def visit_page(fetcher: SafeFetcher, url: str, render: Render) -> Visit:
    try:
        page = await fetcher.fetch(url)
    except TooManyRedirects as error:
        return Visit(url, problem=str(error), has_redirect_loop=True)
    except FetchFailed as error:
        return Visit(url, problem=str(error), blocked_reason=str(error))
    if is_refused(page):
        reason = f"The website blocks automated visits (status {page.status})."
        return Visit(page.url, page, problem=reason, blocked_reason=reason)
    if page.status >= 400:
        return Visit(page.url, page, problem=f"The page returned an error (status {page.status}).")
    if not is_html(page):
        return Visit(page.url, page, problem="The address does not return a web page.")

    visit = Visit(page.url, page, HtmlPage(page))
    if visit.html and visit.html.needs_browser:
        try:
            rendered = await render(page.url)
        except FetchFailed as error:
            return replace(visit, html=None, problem=f"The page builds its content with JavaScript. {error}")
        if rendered.status >= 400:
            return replace(visit, html=None, problem=f"The page returned status {rendered.status} in the browser.")
        visit = replace(visit, html=HtmlPage(as_fetched(page, rendered)), rendered=rendered)
    if visit.html and visit.html.is_challenge:
        reason = "The website shows a security check to automated visitors."
        return replace(visit, html=None, problem=reason, blocked_reason=reason)
    return visit


def as_fetched(page: FetchedPage, rendered: RenderedPage) -> FetchedPage:
    headers = page.headers.copy()
    headers["content-type"] = "text/html; charset=utf-8"
    return replace(page, headers=headers, body=rendered.html.encode("utf-8", errors="replace"))


def is_html(page: FetchedPage) -> bool:
    if page.content_type:
        return page.content_type in ("text/html", "application/xhtml+xml")
    return page.body.lstrip()[:15].lower().startswith((b"<!doctype html", b"<html"))


def is_refused(page: FetchedPage) -> bool:
    return page.status in REFUSED_STATUSES or page.headers.get("cf-mitigated") == "challenge" or "x-amzn-waf-action" in page.headers
