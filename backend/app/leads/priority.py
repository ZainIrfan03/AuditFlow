"""Lead priority formula from Section 2.4.9. The frontend uses the same rounding."""

import math

WEIGHTS = {"opportunity": 40, "completeness": 20, "localPresence": 20, "coverage": 20}


def calculate_priority(
    phone: str, location: str, overall_score: float | None = None, coverage: float | None = None, local_presence: int = 50,
) -> tuple[int, dict]:
    """local_presence is 100 for a matched listing, 0 for no match, and 50 when it was not looked up."""
    values = {
        "opportunity": 50 if overall_score is None else 100 - overall_score,
        "completeness": 50 * sum(bool(field.strip()) for field in (phone, location)),
        "localPresence": local_presence,
        "coverage": coverage or 0,
    }
    score = sum(values[factor] * weight for factor, weight in WEIGHTS.items()) / 100
    breakdown = {factor: {"value": values[factor], "weight": weight} for factor, weight in WEIGHTS.items()}
    return math.floor(score + 0.5), breakdown
