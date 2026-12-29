"""What the audit modules share."""

from dataclasses import dataclass, field

from app.audits.checks import CheckState

NOT_REACHED = "The time limit was reached before this check could finish."


@dataclass(frozen=True)
class CheckResult:
    state: CheckState
    observed: str
    source: str


@dataclass(frozen=True)
class Verification:
    """The outcome of one conversion element (FR-35)."""

    code: str
    element: str
    label: str
    state: CheckState
    reason: str
    target: str


@dataclass
class AuditOutput:
    """Results are kept as soon as each check finishes, so a time limit never loses them."""

    results: dict[str, CheckResult] = field(default_factory=dict)
    verifications: list[Verification] = field(default_factory=list)
    failure: str | None = None


class ModuleAuditor:
    def __init__(self, output: AuditOutput, source: str) -> None:
        self._output = output
        self._source = source

    def record(self, code: str, state: CheckState, observed: str, source: str | None = None) -> None:
        self._output.results[code] = CheckResult(state, observed, source or self._source)

    def skip(self, codes: tuple[str, ...], reason: str, state: CheckState = "not-checked") -> None:
        for code in codes:
            self.record(code, state, reason)
