"""Runs queued audits.

    python -m app.worker
"""

import asyncio
import logging
import threading

from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session

from app.audits.fetcher import SafeFetcher
from app.audits.service import STOPPED_REASON, claim_next_audit, fail_stopped_audits, finish_audit
from app.audits.technical import TechnicalSeoAuditor
from app.core.config import Settings, get_settings
from app.core.database import get_engine
from app.core.redis_client import get_redis
from app.models import Audit

logger = logging.getLogger("auditflow.worker")
IDLE_SECONDS = 2
ERROR_SECONDS = 10


async def audit_website(auditor: TechnicalSeoAuditor, fetcher: SafeFetcher, time_limit: float) -> None:
    try:
        async with asyncio.timeout(time_limit):
            await auditor.run()
    except TimeoutError:
        pass  # finished checks are kept, and the rest become "not checked"
    finally:
        await fetcher.aclose()


def run_audit(audit: Audit, settings: Settings, fetcher: SafeFetcher | None = None) -> None:
    fetcher = fetcher or SafeFetcher(get_redis(), settings.audit_user_agent)
    auditor = TechnicalSeoAuditor(fetcher, audit.target_url, bot_name=settings.audit_user_agent.split("/")[0])
    failure = None
    try:
        asyncio.run(audit_website(auditor, fetcher, settings.audit_time_limit_seconds))
        failure = auditor.blocked_reason
    except Exception:
        logger.exception("Audit %s stopped", audit.id)
        failure = STOPPED_REASON if not auditor.results else None
    with Session(get_engine()) as database:
        finish_audit(database, audit.id, auditor.results, failure)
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
