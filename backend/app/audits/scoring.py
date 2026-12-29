"""Scores and coverage (Section 2.4.6) with the same rounding as the frontend."""

import math
from collections.abc import Iterable
from dataclasses import dataclass

from app.audits.checks import CATALOGUE, CheckState

STATE_VALUES = {"passed": 1.0, "warning": 0.5, "failed": 0.0}
WEIGHTS = {check.code: check.weight for check in CATALOGUE}


@dataclass(frozen=True)
class ModuleScore:
    status: str
    score: int | None
    coverage: int | None
    checked: int
    total: int


def round_half_up(value: float) -> int:
    return math.floor(value + 0.5)


def score_checks(states: Iterable[tuple[str, CheckState]]) -> ModuleScore:
    applicable = [(code, state) for code, state in states if state != "inapplicable"]
    evaluated = [(WEIGHTS[code], STATE_VALUES[state]) for code, state in applicable if state in STATE_VALUES]
    weight = sum(check_weight for check_weight, _ in evaluated)
    return ModuleScore(
        status="failed" if not evaluated else "partial" if len(evaluated) < len(applicable) else "completed",
        score=round_half_up(100 * sum(check_weight * value for check_weight, value in evaluated) / weight) if weight else None,
        coverage=round_half_up(100 * len(evaluated) / len(applicable)) if applicable else None,
        checked=len(evaluated),
        total=len(applicable),
    )


def overall_score(module_scores: Iterable[int | None]) -> int | None:
    """Modules have equal weights; a module without a score is left out."""
    scores = [score for score in module_scores if score is not None]
    return round_half_up(sum(scores) / len(scores)) if scores else None
