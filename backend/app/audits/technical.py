"""Technical SEO checks TS-01 to TS-10 (Table 2.17)."""

import gzip
import io
from dataclasses import dataclass
from urllib.parse import urljoin, urlsplit

from lxml import etree

from app.audits.checks import CheckState
from app.audits.fetcher import MAX_BODY_BYTES, FetchedPage, FetchFailed, SafeFetcher, TooManyRedirects
from app.audits.page import UNSAFE_LINK, HtmlPage, is_same_site
from app.audits.robots import RobotsFile, parse_robots

TITLE_LENGTH = range(30, 61)
DESCRIPTION_LENGTH = range(70, 161)
MAX_CLEAN_REDIRECTS = 2
MINIMUM_INTERNAL_LINKS = 3
CHECKED_LINKS = 20
# The website refuses automated visitors, so its real state is unknown.
REFUSED_STATUSES = {401, 403, 407, 429, 451, 503}
ON_PAGE_CHECKS = ("TS-01", "TS-02", "TS-03", "TS-04", "TS-06", "TS-09", "TS-10")
NOT_REACHED = "The time limit was reached before this check could finish."


@dataclass(frozen=True)
class CheckResult:
    state: CheckState
    observed: str
    source: str


class TechnicalSeoAuditor:
    """Results are kept as soon as each check finishes, so a time limit never loses them."""

    def __init__(self, fetcher: SafeFetcher, url: str, bot_name: str) -> None:
        self._fetcher = fetcher
        self._url = url
        self._bot_name = bot_name
        self._robots = RobotsFile()
        self.results: dict[str, CheckResult] = {}
        self.blocked_reason: str | None = None

    async def run(self) -> None:
        try:
            page = await self._fetcher.fetch(self._url)
        except TooManyRedirects as error:
            self._record("TS-05", "failed", str(error), self._url)
            self._skip(ON_PAGE_CHECKS, "The page could not be opened.")
            page = None
        except FetchFailed as error:
            self.blocked_reason = str(error)
            return
        if page:
            if is_refused(page):
                self.blocked_reason = f"The website blocks automated visits (status {page.status})."
                return
            self._check_status(page)
        await self._check_robots(page.url if page else self._url)
        await self._check_sitemap(page.url if page else self._url)
        if page and page.status < 400:
            await self._check_page(page)

    def _record(self, code: str, state: CheckState, observed: str, source: str) -> None:
        self.results[code] = CheckResult(state, observed, source)

    def _skip(self, codes: tuple[str, ...], reason: str) -> None:
        for code in codes:
            self._record(code, "not-checked", reason, self._url)

    def _check_status(self, page: FetchedPage) -> None:
        observed = f"Status {page.status} after {page.redirects} redirect{'' if page.redirects == 1 else 's'}."
        if page.status >= 400:
            self._record("TS-05", "failed", observed, page.url)
            self._skip(ON_PAGE_CHECKS, f"The page returned an error (status {page.status}).")
        elif page.status == 200:
            self._record("TS-05", "passed" if page.redirects <= MAX_CLEAN_REDIRECTS else "warning", observed, page.url)
        else:
            self._record("TS-05", "not-checked", f"The page returned the unexpected status {page.status}.", page.url)

    async def _check_robots(self, page_url: str) -> None:
        url = urljoin(page_url, "/robots.txt")
        try:
            page = await self._fetcher.fetch(url)
        except FetchFailed as error:
            self._record("TS-07", "not-checked", f"robots.txt could not be opened. {error}", url)
            return
        if page.status in REFUSED_STATUSES or page.status >= 500:
            self._record("TS-07", "not-checked", f"robots.txt returned status {page.status}.", url)
        elif page.status != 200 or is_html(page):
            self._record("TS-07", "warning", "No robots.txt file was found.", url)
        else:
            self._robots = parse_robots(page.body)
            path = path_of(page_url)
            if self._robots.allows(path):
                self._record("TS-07", "passed", f"robots.txt allows {path}", page.url)
            else:
                self._record("TS-07", "failed", f"robots.txt blocks {path} for all search engines.", page.url)

    async def _check_sitemap(self, page_url: str) -> None:
        listed = self._robots.sitemaps[0] if self._robots.sitemaps else None
        url = urljoin(page_url, listed or "/sitemap.xml")
        try:
            page = await self._fetcher.fetch(url)
        except FetchFailed as error:
            self._record("TS-08", "not-checked", f"The sitemap could not be opened. {error}", url)
            return
        if page.status in REFUSED_STATUSES or page.status >= 500:
            self._record("TS-08", "not-checked", f"The sitemap returned status {page.status}.", url)
        elif page.status != 200 or (not listed and is_html(page)):
            self._record("TS-08", "warning", "robots.txt lists a sitemap that does not exist." if listed else "No sitemap was found.", url)
        elif is_sitemap(page):
            self._record("TS-08", "passed", "The sitemap was found and can be read.", page.url)
        else:
            self._record("TS-08", "failed", "The sitemap was found, but it is not a valid sitemap file.", page.url)

    async def _check_page(self, page: FetchedPage) -> None:
        if not is_html(page):
            self._skip(ON_PAGE_CHECKS, "The address does not return a web page.")
            return
        html = HtmlPage(page)
        if html.is_challenge:
            self._skip(("TS-05", *ON_PAGE_CHECKS), "The website shows a security check to automated visitors.")
            return
        if html.needs_browser:
            self._skip(ON_PAGE_CHECKS, "The page builds its content with JavaScript. Checking it needs a browser, which is not available yet.")
            return
        self._check_length("TS-01", html.title, TITLE_LENGTH, "title", page.url)
        self._check_length("TS-02", html.description, DESCRIPTION_LENGTH, "meta description", page.url)
        self._check_headings(html.heading_levels, page.url)
        self._check_structured_data(html, page.url)
        await self._check_canonical(html, page.url)
        await self._check_links(html, page.url)

    def _check_length(self, code: str, value: str, allowed: range, name: str, source: str) -> None:
        if not value:
            self._record(code, "failed", f"The page has no {name}.", source)
        else:
            self._record(code, "passed" if len(value) in allowed else "warning", f"“{value}” ({len(value)} characters)", source)

    def _check_headings(self, levels: list[int], source: str) -> None:
        main_headings = levels.count(1)
        state: CheckState = "passed" if main_headings == 1 else "warning" if main_headings else "failed"
        self._record("TS-03", state, f"{main_headings} H1 heading{'' if main_headings == 1 else 's'} found.", source)
        if not levels:
            self._record("TS-04", "inapplicable", "The page has no headings.", source)
            return
        skipped = [(first, second) for first, second in zip(levels, levels[1:]) if second > first + 1]
        if skipped:
            self._record("TS-04", "warning", f"An H{skipped[0][1]} heading follows an H{skipped[0][0]} heading.", source)
        else:
            self._record("TS-04", "passed", "Heading levels follow each other in order.", source)

    def _check_structured_data(self, html: HtmlPage, source: str) -> None:
        data = html.structured_data
        if data.business_type:
            self._record("TS-09", "passed", f"Structured data of type {data.business_type} was found.", source)
        elif data.has_invalid_block:
            self._record("TS-09", "warning", "The page has structured data, but it contains an error.", source)
        else:
            self._record("TS-09", "warning", "No structured data about the business was found.", source)

    async def _check_canonical(self, html: HtmlPage, source: str) -> None:
        canonicals = html.canonicals
        if not canonicals:
            self._record("TS-06", "warning", "The page has no canonical URL.", source)
            return
        targets = list(dict.fromkeys(html.resolve(address) for address in canonicals))
        target = targets[0]
        if len(targets) > 1:
            self._record("TS-06", "warning", f"The page has {len(targets)} different canonical URLs.", source)
        elif not target:
            self._record("TS-06", "failed", f"The canonical URL “{canonicals[0]}” is not a valid address.", source)
        elif not is_same_site(target, source):
            self._record("TS-06", "failed", f"The canonical URL points to another website: {target}", source)
        elif target == source:
            self._record("TS-06", "passed", f"Canonical URL: {target}", source)
        else:
            try:
                status = (await self._fetcher.fetch(target, follow_redirects=False, read_body=False)).status
            except FetchFailed as error:
                self._record("TS-06", "not-checked", f"The canonical URL could not be opened. {error}", source)
                return
            if status in REFUSED_STATUSES:
                self._record("TS-06", "not-checked", f"The canonical URL returned status {status}.", source)
            else:
                self._record("TS-06", "passed" if status == 200 else "failed", f"Canonical URL: {target} (status {status})", source)

    async def _check_links(self, html: HtmlPage, source: str) -> None:
        links = html.internal_links
        safe_links = [link for link in links if not UNSAFE_LINK.search(link) and self._robots.allows(path_of(link), self._bot_name)]
        broken: list[str] = []
        checked = 0
        sample = safe_links[:CHECKED_LINKS]
        for link in sample:
            try:
                status = (await self._fetcher.fetch(link, read_body=False)).status
            except TooManyRedirects:
                broken.append(f"{link} (too many redirects)")
                checked += 1
                continue
            except FetchFailed:
                continue
            if status in REFUSED_STATUSES:
                continue
            checked += 1
            if status >= 400:
                broken.append(f"{link} (status {status})")
        summary = f"{len(links)} internal links found, {checked} opened."
        if broken:
            self._record("TS-10", "failed", f"{summary} {len(broken)} broken: {', '.join(broken[:3])}", source)
        elif len(links) < MINIMUM_INTERNAL_LINKS:
            self._record("TS-10", "warning", summary, source)
        elif checked < len(sample) / 2 or not checked:
            self._record("TS-10", "not-checked", f"Most internal links could not be opened by the audit. {summary}", source)
        else:
            self._record("TS-10", "passed", f"{summary} None are broken.", source)


def path_of(url: str) -> str:
    parts = urlsplit(url)
    return f"{parts.path or '/'}{'?' + parts.query if parts.query else ''}"


def is_html(page: FetchedPage) -> bool:
    if page.content_type:
        return page.content_type in ("text/html", "application/xhtml+xml")
    return page.body.lstrip()[:15].lower().startswith((b"<!doctype html", b"<html"))


def is_refused(page: FetchedPage) -> bool:
    return page.status in REFUSED_STATUSES or page.headers.get("cf-mitigated") == "challenge"


def is_sitemap(page: FetchedPage) -> bool:
    body = page.body
    if body.startswith(b"\x1f\x8b"):
        try:
            with gzip.open(io.BytesIO(body)) as archive:
                body = archive.read(MAX_BODY_BYTES)
        except (OSError, EOFError):
            return False
    if page.content_type == "text/plain" and body.lstrip().startswith((b"http://", b"https://")):
        return True  # a plain list of addresses is a valid sitemap
    try:
        # Entities and external files stay off, so the XML cannot read files or open addresses.
        root = etree.fromstring(body.lstrip(), etree.XMLParser(resolve_entities=False, no_network=True, load_dtd=False))
    except (etree.XMLSyntaxError, ValueError):
        return False
    return root is not None and etree.QName(root).localname in ("urlset", "sitemapindex")
