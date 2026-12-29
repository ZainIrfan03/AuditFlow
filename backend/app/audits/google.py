"""Google Places API (New) and PageSpeed Insights. Both use one API key, which is sent only to Google."""

import logging
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any, Literal

import httpx

logger = logging.getLogger("auditflow.google")
PLACES_URL = "https://places.googleapis.com/v1/places:searchText"
PAGESPEED_URL = "https://pagespeedonline.googleapis.com/pagespeedonline/v5/runPagespeed"
PLACES_SECONDS = 15
PAGESPEED_SECONDS = 120
LOCATION_RADIUS_METERS = 2000
PLACE_FIELDS = (
    "displayName", "formattedAddress", "nationalPhoneNumber", "internationalPhoneNumber", "websiteUri", "googleMapsUri",
    "rating", "userRatingCount", "primaryType", "primaryTypeDisplayName",
)
VITALS = {"LARGEST_CONTENTFUL_PAINT_MS": "LCP", "INTERACTION_TO_NEXT_PAINT": "INP", "CUMULATIVE_LAYOUT_SHIFT_SCORE": "CLS"}
VITAL_RATINGS: dict[str, "VitalRating"] = {"FAST": "good", "AVERAGE": "needs improvement", "SLOW": "poor"}
VitalRating = Literal["good", "needs improvement", "poor"]


class ServiceUnavailable(Exception):
    """The message is safe to show to the user."""


@dataclass(frozen=True)
class Place:
    name: str
    address: str = ""
    phones: tuple[str, ...] = ()
    website: str = ""
    maps_url: str = ""
    rating: float | None = None
    review_count: int = 0
    category: str = ""


@dataclass(frozen=True)
class PageSpeedResult:
    performance: int | None
    vitals: dict[str, VitalRating]
    is_whole_site: bool


async def request_json(client: httpx.AsyncClient, service: str, method: str, url: str, **options: Any) -> dict:
    try:
        response = await client.request(method, url, **options)
        if response.is_success and isinstance(data := response.json(), dict):
            return data
    except httpx.TimeoutException as error:
        raise ServiceUnavailable(f"{service} did not answer in time.") from error
    except (httpx.HTTPError, ValueError) as error:
        raise ServiceUnavailable(f"{service} could not be reached.") from error
    logger.warning("%s answered with status %s", service, response.status_code)
    if response.status_code in (401, 403):
        raise ServiceUnavailable(f"{service} refused the API key. Ask your administrator to check it.")
    if response.status_code == 429:
        raise ServiceUnavailable(f"The {service} limit was reached. Try again later.")
    raise ServiceUnavailable(f"{service} could not complete the request (status {response.status_code}).")


class PlacesClient:
    def __init__(self, api_key: str, transport: httpx.AsyncBaseTransport | None = None, is_allowed: Callable[[], bool] = lambda: True) -> None:
        self._api_key = api_key
        self._is_allowed = is_allowed
        self._transport = transport

    async def search(self, text: str, position: tuple[float, float] | None = None) -> list[Place]:
        if not self._is_allowed():
            raise ServiceUnavailable("Today’s limit for Google listing lookups was reached. Run the audit again tomorrow.")
        body: dict[str, Any] = {"textQuery": text, "pageSize": 5}
        if position:
            center = {"latitude": position[0], "longitude": position[1]}
            body["locationBias"] = {"circle": {"center": center, "radius": LOCATION_RADIUS_METERS}}
        headers = {"X-Goog-Api-Key": self._api_key, "X-Goog-FieldMask": ",".join(f"places.{name}" for name in PLACE_FIELDS)}
        async with httpx.AsyncClient(transport=self._transport, timeout=PLACES_SECONDS) as client:
            data = await request_json(client, "Google Places", "POST", PLACES_URL, json=body, headers=headers)
        return [to_place(item) for item in data.get("places", [])]


class PageSpeedClient:
    def __init__(self, api_key: str, transport: httpx.AsyncBaseTransport | None = None) -> None:
        self._api_key = api_key
        self._transport = transport

    async def test(self, url: str) -> PageSpeedResult:
        parameters = {"url": url, "strategy": "mobile", "category": "performance"}
        async with httpx.AsyncClient(transport=self._transport, timeout=PAGESPEED_SECONDS) as client:
            data = await request_json(client, "PageSpeed Insights", "GET", PAGESPEED_URL, params=parameters, headers={"X-Goog-Api-Key": self._api_key})
        score = data.get("lighthouseResult", {}).get("categories", {}).get("performance", {}).get("score")
        field_data = data.get("loadingExperience", {})
        ratings = {VITALS[name]: VITAL_RATINGS.get(metric.get("category")) for name, metric in field_data.get("metrics", {}).items() if name in VITALS}
        return PageSpeedResult(
            performance=round(score * 100) if isinstance(score, int | float) else None,
            vitals={name: rating for name, rating in ratings.items() if rating}, is_whole_site=field_data.get("origin_fallback") is True,
        )


def to_place(item: dict) -> Place:
    category = item.get("primaryTypeDisplayName", {}).get("text") or item.get("primaryType", "").replace("_", " ")
    return Place(
        name=item.get("displayName", {}).get("text", ""), address=item.get("formattedAddress", ""),
        phones=tuple(phone for name in ("internationalPhoneNumber", "nationalPhoneNumber") if (phone := item.get(name))),
        website=item.get("websiteUri", ""), maps_url=item.get("googleMapsUri", ""), rating=item.get("rating"),
        review_count=item.get("userRatingCount", 0), category=category,
    )
