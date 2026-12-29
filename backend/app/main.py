from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.audits.router import router as audits_router
from app.audits.service import AuditAlreadyActive, AuditNotAvailable, AuditNotFound
from app.auth.account_service import LinkNotValid
from app.auth.dependencies import Database, RedisClient
from app.auth.router import router as auth_router
from app.core.errors import register_error_handlers
from app.core.middleware import configure_logging, register_middleware
from app.core.url_validator import UrlRejected
from app.dashboard.router import router as dashboard_router
from app.leads.router import router as leads_router
from app.leads.service import LeadAlreadyClosed, LeadNotFound
from app.public_forms.router import router as public_forms_router
from app.workspaces.router import router as workspace_router

configure_logging()
app = FastAPI(title="AuditFlow API", docs_url="/api/docs", openapi_url="/api/openapi.json", redoc_url=None)
register_middleware(app)
register_error_handlers(app)
app.include_router(auth_router)
app.include_router(leads_router)
app.include_router(audits_router)
app.include_router(dashboard_router)
app.include_router(workspace_router)
app.include_router(public_forms_router)


@app.exception_handler(LeadNotFound)
def report_missing_lead(_: Request, __: LeadNotFound) -> JSONResponse:
    return JSONResponse({"detail": "This lead does not exist."}, status_code=404)


@app.exception_handler(LeadAlreadyClosed)
def report_closed_lead(_: Request, __: LeadAlreadyClosed) -> JSONResponse:
    return JSONResponse({"detail": "This lead is already closed."}, status_code=409)


@app.exception_handler(AuditNotFound)
def report_missing_audit(_: Request, __: AuditNotFound) -> JSONResponse:
    return JSONResponse({"detail": "This audit does not exist."}, status_code=404)


@app.exception_handler(AuditAlreadyActive)
def report_active_audit(_: Request, __: AuditAlreadyActive) -> JSONResponse:
    return JSONResponse({"detail": "An audit is already queued or running for this lead."}, status_code=409)


@app.exception_handler(AuditNotAvailable)
def report_unavailable_audit(_: Request, __: AuditNotAvailable) -> JSONResponse:
    message = "Only Technical SEO can be audited now. Choose Technical SEO or all audits."
    return JSONResponse({"detail": message, "fields": [{"field": "auditScope", "message": message}]}, status_code=422)


@app.exception_handler(LinkNotValid)
def report_invalid_link(_: Request, __: LinkNotValid) -> JSONResponse:
    return JSONResponse({"detail": "This link has expired or was already used. Request a new one."}, status_code=400)


@app.exception_handler(UrlRejected)
def report_rejected_url(_: Request, error: UrlRejected) -> JSONResponse:
    return JSONResponse({"detail": str(error), "fields": [{"field": "website", "message": str(error)}]}, status_code=422)


@app.get("/api/health", tags=["Health"])
def check_health(database: Database, redis: RedisClient) -> dict[str, str]:
    database.execute(text("SELECT 1"))
    redis.ping()
    return {"status": "ok"}
