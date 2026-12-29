import uuid
from datetime import datetime
from typing import Literal

from app.audits.checks import CheckState, ModuleName, expected_checks, modules_in_scope
from app.audits.findings import FINDINGS
from app.audits.scoring import score_checks
from app.core.schemas import ApiModel
from app.models import Audit

RunStatus = Literal["queued", "running", "completed", "partial", "failed"]
NOT_AVAILABLE_NOTE = "This audit was not available yet when this run finished. Run a new audit to check it."


class CheckResponse(ApiModel):
    code: str
    state: CheckState
    observed_value: str | None = None


class FindingEvidence(ApiModel):
    source: str
    observed_value: str


class FindingResponse(ApiModel):
    code: str
    title: str
    severity: Literal["high", "medium", "low"]
    explanation: str
    recommendation: str
    evidence: FindingEvidence


class ModuleResponse(ApiModel):
    type: ModuleName
    status: RunStatus | Literal["not-checked"]
    checks: list[CheckResponse]
    checked: int
    total: int
    check_set_id: str | None = None
    score: int | None = None
    coverage: int | None = None
    note: str | None = None
    findings: list[FindingResponse]


class CategoryResponse(ApiModel):
    name: str
    source: Literal["manual", "general"]


class AuditResponse(ApiModel):
    id: uuid.UUID
    lead_id: uuid.UUID
    scope: Literal["all", "technical", "local", "optimization"]
    status: RunStatus
    requested_at: datetime
    finished_at: datetime | None
    category: CategoryResponse
    scoring_version: str
    modules: list[ModuleResponse]
    retry_of: uuid.UUID | None


def to_module(audit: Audit, module: ModuleName, with_details: bool) -> ModuleResponse:
    is_active = audit.status in ("queued", "running")
    codes = [check.code for check in expected_checks(module, audit.business_category)]
    if is_active:
        return ModuleResponse(type=module, status=audit.status, checks=[], checked=0, total=len(codes), findings=[])

    evidence = [row for row in audit.evidence if row.module_name == module and row.source_type == "deterministic"]
    if not evidence:  # audits from before Phase 4
        checks = [CheckResponse(code=code, state="not-checked") for code in codes]
        return ModuleResponse(type=module, status="not-checked", checks=checks, checked=0, total=len(codes), note=NOT_AVAILABLE_NOTE, findings=[])
    result = score_checks((row.check_code, row.check_state) for row in evidence)
    findings = [
        FindingResponse(code=row.check_code, title=text.title, severity=text.severity, explanation=text.explanation,
                        recommendation=text.recommendation, evidence=FindingEvidence(source=row.source_url, observed_value=row.measured_value))
        for row in evidence if with_details and (text := FINDINGS.get((row.check_code, row.check_state)))
    ]
    order = {"high": 0, "medium": 1, "low": 2}
    return ModuleResponse(
        type=module, status=result.status, checked=result.checked, total=result.total, score=result.score, coverage=result.coverage,
        checks=[CheckResponse(code=row.check_code, state=row.check_state, observed_value=row.measured_value if with_details else None) for row in evidence],
        check_set_id="|".join([audit.scoring_config_version, *codes]), note=audit.error_summary,
        findings=sorted(findings, key=lambda finding: order[finding.severity]),
    )


def to_category(audit: Audit) -> CategoryResponse:
    """Without a chosen category the general profile applies (FR-33). The classifier follows in Phase 7."""
    return CategoryResponse(name=audit.business_category, source="manual") if audit.business_category else CategoryResponse(name="Other", source="general")


def to_response(audit: Audit, with_details: bool = False) -> AuditResponse:
    """Lists leave out findings and observed values, which make up most of the data."""
    return AuditResponse(
        id=audit.id, lead_id=audit.lead_id, scope=audit.audit_scope, status=audit.status, requested_at=audit.created_at,
        finished_at=audit.completed_at, category=to_category(audit),
        scoring_version=audit.scoring_config_version, retry_of=audit.retry_of,
        modules=[to_module(audit, module, with_details) for module in modules_in_scope(audit.audit_scope)],
    )
