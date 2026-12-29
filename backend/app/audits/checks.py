"""Check catalogue (Table 2.17). The frontend lists the same checks in constants/audit-checks.ts."""

from dataclasses import dataclass
from typing import Literal

# Change this when a rule or weight changes. Every audit stores the version it used.
SCORING_VERSION = "1.0"

CheckState = Literal["passed", "warning", "failed", "not-checked", "inapplicable"]
ModuleName = Literal["technical", "local", "optimization"]

MODULES: tuple[ModuleName, ...] = ("technical", "local", "optimization")
# Modules the engine can run. Local SEO and Website Optimization follow in Phase 4.
AVAILABLE_MODULES: frozenset[ModuleName] = frozenset({"technical"})

BOOKING_CATEGORIES = ("Restaurant", "Clinic", "Law Firm", "Salon", "Real Estate", "Digital Agency")


@dataclass(frozen=True)
class Check:
    code: str
    module: ModuleName
    weight: int
    categories: tuple[str, ...] = ()


CATALOGUE = (
    Check("TS-01", "technical", 2), Check("TS-02", "technical", 1), Check("TS-03", "technical", 1), Check("TS-04", "technical", 1),
    Check("TS-05", "technical", 2), Check("TS-06", "technical", 1), Check("TS-07", "technical", 2), Check("TS-08", "technical", 1),
    Check("TS-09", "technical", 1), Check("TS-10", "technical", 1),
    Check("LS-01", "local", 2), Check("LS-02", "local", 2), Check("LS-03", "local", 1), Check("LS-04", "local", 1),
    Check("LS-05", "local", 1), Check("LS-06", "local", 1),
    Check("WO-01", "optimization", 2), Check("WO-02", "optimization", 2), Check("WO-03", "optimization", 2), Check("WO-04", "optimization", 2),
    Check("WO-05", "optimization", 1), Check("WO-06", "optimization", 2), Check("WO-07", "optimization", 1),
    Check("WO-08", "optimization", 2, BOOKING_CATEGORIES), Check("WO-09", "optimization", 2, ("Online Store",)),
)


def modules_in_scope(scope: str) -> list[ModuleName]:
    return [module for module in MODULES if scope in ("all", module)]


def can_run(scope: str) -> bool:
    return not AVAILABLE_MODULES.isdisjoint(modules_in_scope(scope))


def expected_checks(module: ModuleName, category: str | None) -> list[Check]:
    """Common checks, plus the one that the business category adds."""
    return [check for check in CATALOGUE if check.module == module and (not check.categories or category in check.categories)]
