"""Runs the modules in the scope of one audit (UC-03). One failing module never stops the others."""

import asyncio
import logging
from collections.abc import Coroutine

from app.audits.browser import Render
from app.audits.checks import ModuleName, modules_in_scope
from app.audits.fetcher import SafeFetcher
from app.audits.google import PageSpeedClient, PlacesClient
from app.audits.local import Business, LocalSeoAuditor
from app.audits.module import AuditOutput
from app.audits.optimization import WebsiteOptimizationAuditor
from app.audits.technical import TechnicalSeoAuditor
from app.audits.visit import visit_page

logger = logging.getLogger("auditflow.worker")


class AuditRunner:
    def __init__(
        self, fetcher: SafeFetcher, render: Render, bot_name: str, places: PlacesClient | None = None, pagespeed: PageSpeedClient | None = None,
    ) -> None:
        self._fetcher = fetcher
        self._render = render
        self._bot_name = bot_name
        self._places = places
        self._pagespeed = pagespeed
        self.output = AuditOutput()

    async def run(self, url: str, scope: str, business: Business, category: str | None) -> None:
        visit = await visit_page(self._fetcher, url, self._render)
        self.output.failure = visit.blocked_reason
        auditors = {
            "technical": TechnicalSeoAuditor(self.output, self._fetcher, visit, self._bot_name),
            "local": LocalSeoAuditor(self.output, self._fetcher, visit, business, self._places),
            "optimization": WebsiteOptimizationAuditor(self.output, self._fetcher, visit, category, self._render, self._pagespeed),
        }
        await asyncio.gather(*(self._run_module(module, auditors[module].run()) for module in modules_in_scope(scope)))

    async def _run_module(self, module: ModuleName, work: Coroutine) -> None:
        try:
            await work
        except Exception:
            logger.exception("The %s module stopped", module)
