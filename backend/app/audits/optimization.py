"""Website Optimization checks WO-01 to WO-09 (Table 2.17)."""

import asyncio

from app.audits.browser import Render, RenderedPage
from app.audits.checks import CheckState, expected_checks
from app.audits.conversion import ConversionPathVerifier, find_candidates
from app.audits.fetcher import FetchFailed, SafeFetcher
from app.audits.google import PageSpeedClient, ServiceUnavailable
from app.audits.module import AuditOutput, ModuleAuditor
from app.audits.visit import REFUSED_STATUSES, Visit

SPEED_CHECKS = ("WO-01", "WO-02")
NO_KEY = "The PageSpeed test is not set up yet."
GOOD_PERFORMANCE, FAIR_PERFORMANCE = 90, 50
MEGABYTE = 1024 * 1024
GOOD_WEIGHT, FAIR_WEIGHT = 3 * MEGABYTE, 5 * MEGABYTE
VITALS = ("LCP", "INP", "CLS")
CONVERSION_NAMES = {"WO-06": "contact option", "WO-07": "review or testimonial section", "WO-08": "booking or quote option", "WO-09": "purchase option"}
KEYWORD_CHECKS = ("WO-07", "WO-08", "WO-09")


class WebsiteOptimizationAuditor(ModuleAuditor):
    def __init__(
        self, output: AuditOutput, fetcher: SafeFetcher, visit: Visit, category: str | None, render: Render, pagespeed: PageSpeedClient | None,
    ) -> None:
        super().__init__(output, visit.url)
        self._fetcher = fetcher
        self._visit = visit
        self._category = category
        self._render = render
        self._pagespeed = pagespeed
        self._conversion_checks = tuple(check.code for check in expected_checks("optimization", category) if check.code in CONVERSION_NAMES)

    async def run(self) -> None:
        if not self._visit.html:
            self.skip((*SPEED_CHECKS, "WO-03", "WO-04", "WO-05", *self._conversion_checks), self._visit.problem)
            return
        has_viewport = self._visit.html.has_mobile_viewport
        self.record("WO-03", "passed" if has_viewport else "failed", "The page adapts to the width of the phone." if has_viewport else "The page has no viewport setting for phones.")
        await asyncio.gather(self._check_speed(), self._check_https(), self._check_in_browser())

    async def _check_speed(self) -> None:
        if not self._pagespeed:
            self.skip(SPEED_CHECKS, NO_KEY)
            return
        try:
            result = await self._pagespeed.test(self._visit.url)
        except ServiceUnavailable as error:
            self.skip(SPEED_CHECKS, str(error))
            return
        if result.performance is None:
            self.skip(("WO-01",), "PageSpeed Insights gave no performance score.")
        else:
            state = "passed" if result.performance >= GOOD_PERFORMANCE else "warning" if result.performance >= FAIR_PERFORMANCE else "failed"
            self.record("WO-01", state, f"Mobile performance score: {result.performance} of 100")
        self._check_vitals(result.vitals, result.is_whole_site)

    def _check_vitals(self, vitals: dict, is_whole_site: bool) -> None:
        ratings = [vitals.get(name) for name in VITALS]
        observed = ", ".join(f"{name} {vitals[name]}" for name in VITALS if name in vitals)
        observed += " (visitors of the whole website)" if is_whole_site else " (visitors of this page)"
        if "poor" in ratings:
            self.record("WO-02", "failed", observed)
        elif None in ratings:
            self.skip(("WO-02",), "Google does not have enough visitor data for this website.")
        else:
            self.record("WO-02", "warning" if "needs improvement" in ratings else "passed", observed)

    async def _check_https(self) -> None:
        url = self._visit.url
        address = url.split("://", 1)[1]
        if url.startswith("https://"):
            try:
                other = await self._fetcher.fetch(f"http://{address}", read_body=False)
            except FetchFailed as error:
                self.record("WO-04", "not-checked", f"The page uses HTTPS, but its HTTP address could not be tested. {error}")
                return
            if other.url.startswith("https://"):
                self.record("WO-04", "passed", "The page uses HTTPS, and its HTTP address redirects to HTTPS.")
            elif other.status in REFUSED_STATUSES or other.status >= 400:
                self.record("WO-04", "not-checked", f"The page uses HTTPS, but its HTTP address returned status {other.status}.")
            else:
                self.record("WO-04", "warning", "The page uses HTTPS, but its HTTP address opens without a redirect.")
            return
        try:
            secure = await self._fetcher.fetch(f"https://{address}", read_body=False)
            has_https = secure.status < 400 and secure.url.startswith("https://")
        except FetchFailed:
            has_https = False
        if has_https:
            self.record("WO-04", "warning", "The website supports HTTPS, but its HTTP address opens without a redirect.")
        else:
            self.record("WO-04", "failed", "The page is not available over HTTPS.")

    async def _check_in_browser(self) -> None:
        try:
            page = self._visit.rendered or await self._render(self._visit.url)
        except FetchFailed as error:
            self.skip(("WO-05", *self._conversion_checks), str(error))
            return
        if page.status >= 400:
            self.skip(("WO-05", *self._conversion_checks), f"The page returned status {page.status} in the browser.")
            return
        self._check_weight(page)
        for code in self._conversion_checks:
            await self._check_conversion(code, page)

    def _check_weight(self, page: RenderedPage) -> None:
        weight = page.downloaded_bytes
        observed = f"{weight / MEGABYTE:.1f} MB downloaded on the first visit"
        if weight > FAIR_WEIGHT:
            self.record("WO-05", "failed", observed)
        elif not page.is_loaded:
            self.record("WO-05", "not-checked", f"The page did not finish loading. {observed}.")
        else:
            self.record("WO-05", "passed" if weight <= GOOD_WEIGHT else "warning", observed)

    async def _check_conversion(self, code: str, page: RenderedPage) -> None:
        name = CONVERSION_NAMES[code]
        verifier = ConversionPathVerifier(self._fetcher)
        verified = [await verifier.verify(code, element) for element in find_candidates(page.elements, code, self._category)]
        self._output.verifications.extend(verified)
        working = [item for item in verified if item.state == "passed"]
        if working:
            self.record(code, "passed", f"{len(working)} working {name}{'' if len(working) == 1 else 's'} found: “{working[0].label}” {working[0].reason}.", page.url)
        elif any(item.state == "not-checked" for item in verified):
            unclear = next(item for item in verified if item.state == "not-checked")
            self.record(code, "not-checked", f"A possible {name}, “{unclear.label}”, {unclear.reason}.", page.url)
        elif verified:
            self.record(code, "failed", f"The {name} “{verified[0].label}” {verified[0].reason}.", page.url)
        elif code in KEYWORD_CHECKS and self._visit.html and self._visit.html.language not in ("", "en"):
            self.record(code, "not-checked", f"The audit looks for English words, and this page is in another language ({self._visit.html.language}).", page.url)
        else:
            state: CheckState = "warning" if code == "WO-07" else "failed"
            self.record(code, state, f"No {name} was found on the page.", page.url)
