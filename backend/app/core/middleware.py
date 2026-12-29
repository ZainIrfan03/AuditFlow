import json
import logging
import sys
import time
import uuid

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from app.core.config import get_settings

SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
request_logger = logging.getLogger("auditflow.requests")


def configure_logging() -> None:
    if not request_logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(logging.Formatter("%(message)s"))
        request_logger.addHandler(handler)
    request_logger.setLevel(logging.INFO)
    request_logger.propagate = False


def register_middleware(app: FastAPI) -> None:
    @app.middleware("http")
    async def protect_and_log(request: Request, call_next):
        started_at = time.perf_counter()
        request_id = uuid.uuid4().hex
        origin = request.headers.get("origin")
        status_code = 500
        try:
            # Covers login too, where no CSRF token exists yet.
            if request.method not in SAFE_METHODS and origin and origin not in get_settings().allowed_origins:
                response = JSONResponse({"detail": "This origin is not allowed."}, status_code=403)
            elif int(request.headers.get("content-length") or 0) > get_settings().maximum_request_bytes:
                response = JSONResponse({"detail": "This request is too large."}, status_code=413)
            else:
                response = await call_next(request)
            status_code = response.status_code
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Content-Type-Options"] = "nosniff"
            response.headers["Cache-Control"] = "no-store"
            return response
        finally:
            # The query string is left out because searches can contain contact details.
            request_logger.info(json.dumps({
                "time": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status": status_code,
                "duration_ms": round((time.perf_counter() - started_at) * 1000),
            }))
