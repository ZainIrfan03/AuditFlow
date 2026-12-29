"""Runs queued audits.

    python -m app.worker
"""

import asyncio
import logging
import threading
from datetime import UTC, datetime

import httpx
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.audits.browser import RenderedPage, render_page
from app.audits.fetcher import SafeFetcher
from app.audits.google import PageSpeedClient, PlacesClient
from app.audits.local import Business
from app.audits.runner import AuditRunner
from app.audits.service import STOPPED_REASON, claim_next_audit, fail_stopped_audits, finish_audit
from app.core.config import Settings, get_settings
from app.core.database import get_engine
from app.core.rate_limit import allow_request
from app.core.redis_client import get_redis
from app.models import Audit, Lead

logger = logging.getLogger("auditflow.worker")
IDLE_SECONDS = 2
ERROR_SECONDS = 10


async def audit_website(runner: AuditRunner, fetcher: SafeFetcher, audit: Audit, business: Business, time_limit: float) -> None:
    try:
        async with asyncio.timeout(time_limit):
            await runner.run(audit.target_url, audit.audit_scope, business, audit.business_category)
    except TimeoutError:
        pass  # finished checks are kept, and the rest become "not checked"
    finally:
        await fetcher.aclose()


def create_runner(settings: Settings, fetcher: SafeFetcher) -> AuditRunner:
    async def render(url: str) -> RenderedPage:
        await fetcher.wait_for_turn(httpx.URL(url).raw_host.decode("ascii"))
        return await render_page(url, settings.audit_user_agent, settings.audit_browser)

    def is_lookup_allowed() -> bool:
        name = f"places:{datetime.now(UTC):%Y-%m-%d}"
        return allow_request(get_redis(), name, settings.google_places_daily_limit, window_seconds=24 * 60 * 60)

    key = settings.google_api_key
    return AuditRunner(
        fetcher, render, bot_name=settings.audit_user_agent.split("/")[0],
        places=PlacesClient(key, is_allowed=is_lookup_allowed) if key else None, pagespeed=PageSpeedClient(key) if key else None,
    )


def run_audit(audit: Audit, settings: Settings, runner: AuditRunner | None = None, fetcher: SafeFetcher | None = None) -> None:
    with Session(get_engine()) as database:
        lead = database.get(Lead, audit.lead_id)
        if not lead:  # deleted after the audit was queued
            return
        business = Business(lead.business_name, lead.location, lead.maps_url)
    fetcher = fetcher or SafeFetcher(get_redis(), settings.audit_user_agent)
    runner = runner or create_runner(settings, fetcher)
    try:
        asyncio.run(audit_website(runner, fetcher, audit, business, settings.audit_time_limit_seconds))
    except Exception:
        logger.exception("Audit %s stopped", audit.id)
        if not runner.output.results:
            runner.output.failure = STOPPED_REASON
    with Session(get_engine()) as database:
        finish_audit(database, audit.id, runner.output)
    logger.info("Audit %s finished", audit.id)


def run_next_audit(settings: Settings) -> bool:
    with Session(get_engine(), expire_on_commit=False) as database:
        fail_stopped_audits(database, settings.audit_time_limit_seconds)
        audit = claim_next_audit(database)
    if audit:
        run_audit(audit, settings)
    return audit is not None


def work(stop: threading.Event) -> None:
    settings = get_settings()
    while not stop.is_set():
        try:
            if not run_next_audit(settings):
                stop.wait(IDLE_SECONDS)
        except OperationalError:
            logger.error("The database is not available. Trying again in %s seconds.", ERROR_SECONDS)
            stop.wait(ERROR_SECONDS)
        except Exception:
            logger.exception("The worker could not run an audit")
            stop.wait(ERROR_SECONDS)


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(message)s")
    logging.getLogger("httpx").setLevel(logging.WARNING)  # its log contains full addresses
    stop = threading.Event()
    threads = [threading.Thread(target=work, args=(stop,), daemon=True) for _ in range(get_settings().audit_workers)]
    for thread in threads:
        thread.start()
    logger.info("Waiting for audits. Press Ctrl+C to stop.")
    try:
        while True:
            stop.wait(3600)
    except KeyboardInterrupt:
        stop.set()


if __name__ == "__main__":
    main()
