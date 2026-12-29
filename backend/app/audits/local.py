"""Local SEO checks LS-01 to LS-06 (Table 2.17), from public listing data and the website only."""

import re
from dataclasses import dataclass
from difflib import SequenceMatcher
from urllib.parse import unquote_plus, urlsplit

from app.audits.fetcher import FetchFailed, SafeFetcher
from app.audits.google import Place, PlacesClient, ServiceUnavailable
from app.audits.module import AuditOutput, ModuleAuditor
from app.audits.page import HtmlPage, host_of
from app.audits.visit import Visit, is_html

LISTING_CHECKS = ("LS-02", "LS-03", "LS-04", "LS-05")
NO_KEY = "The Google listing lookup is not set up yet."
LEGAL_FORMS = {"llc", "ltd", "limited", "inc", "incorporated", "co", "corp", "company", "pvt", "private", "plc", "gmbh", "the", "and"}
SHORT_MAPS_HOSTS = {"maps.app.goo.gl", "g.page", "goo.gl"}
# A different website on the listing usually means another business, so the names must be almost equal.
SIMILARITY_WITH_SAME_WEBSITE, SIMILARITY_WITHOUT_WEBSITE, SIMILARITY_WITH_OTHER_WEBSITE = 0.3, 0.75, 0.9
GOOD_RATING, FAIR_RATING = 4.0, 3.0
MANY_REVIEWS, SOME_REVIEWS = 20, 5


@dataclass(frozen=True)
class Business:
    name: str
    location: str
    maps_url: str = ""


class LocalSeoAuditor(ModuleAuditor):
    def __init__(self, output: AuditOutput, fetcher: SafeFetcher, visit: Visit, business: Business, places: PlacesClient | None) -> None:
        super().__init__(output, visit.url)
        self._fetcher = fetcher
        self._visit = visit
        self._business = business
        self._places = places

    async def run(self) -> None:
        self._check_structured_data()
        place = await self._find_listing()
        if place:
            self._check_listing(place)
            await self._check_consistency(place)

    async def _find_listing(self) -> Place | None:
        position = None if self._business.location else await self._position_from_maps_link()
        if not self._business.name or not (self._business.location or position):
            self.record("LS-01", "warning", "The lead has no location, so the listing was not looked up.")
            self.skip(LISTING_CHECKS, "No listing was looked up.", "inapplicable")
            return None
        if not self._places:
            self.skip(("LS-01", *LISTING_CHECKS), NO_KEY)
            return None
        try:
            found = await self._places.search(f"{self._business.name} {self._business.location}".strip(), position)
        except ServiceUnavailable as error:
            self.skip(("LS-01", *LISTING_CHECKS), str(error))
            return None
        place = best_match(found, self._business.name, self._visit.url)
        if not place:
            self.record("LS-01", "failed", f"No public Google listing matches “{self._business.name}” in this location.")
            self.skip(LISTING_CHECKS, "There is no listing to check.", "inapplicable")
            return None
        self.record("LS-01", "passed", f"Listing found: {place.name}{', ' + place.address if place.address else ''}", place.maps_url)
        return place

    async def _position_from_maps_link(self) -> tuple[float, float] | None:
        link = self._business.maps_url
        if link and host_of(link) in SHORT_MAPS_HOSTS:
            try:
                link = (await self._fetcher.fetch(link, follow_redirects=False, read_body=False)).headers.get("location", "")
            except FetchFailed:
                return None
        return position_in(link)

    def _check_listing(self, place: Place) -> None:
        source = place.maps_url
        self.record("LS-03", "passed" if place.category else "warning", f"Category: {place.category}" if place.category else "The listing has no main category.", source)
        if place.rating is None:
            self.record("LS-04", "inapplicable", "The listing has no rating.", source)
        else:
            state = "passed" if place.rating >= GOOD_RATING else "warning" if place.rating >= FAIR_RATING else "failed"
            self.record("LS-04", state, f"Rating {place.rating:.1f} of 5", source)
        state = "passed" if place.review_count >= MANY_REVIEWS else "warning" if place.review_count >= SOME_REVIEWS else "failed"
        self.record("LS-05", state, f"{place.review_count} review{'' if place.review_count == 1 else 's'}", source)

    async def _check_consistency(self, place: Place) -> None:
        if not self._visit.html:
            self.skip(("LS-02",), self._visit.problem)
            return
        pages = [self._visit.html, *([contact] if (contact := await self._contact_page()) else [])]
        text = " ".join(page.contact_text for page in pages)
        phone_text = re.sub(r"[^\d]", "", text)
        details = {"name": has_name(place.name, text)}
        if place.phones:
            details["phone"] = any(significant_digits(phone) in phone_text for phone in place.phones)
        if place.address:
            details["address"] = has_address(place.address, text)
        missing = [name for name, is_found in details.items() if not is_found]
        listing = "; ".join(filter(None, (place.name, place.phones[0] if place.phones else "", place.address)))
        if not missing:
            self.record("LS-02", "passed", f"The website shows the same {', '.join(details)} as the listing: {listing}")
        else:
            checked = "home and contact pages" if len(pages) > 1 else "home page"
            self.record("LS-02", "warning" if len(missing) == 1 else "failed", f"Listing: {listing}. Not found on the {checked}: {', '.join(missing)}")

    async def _contact_page(self) -> HtmlPage | None:
        assert self._visit.html
        link = next((link for link in self._visit.html.internal_links if "contact" in urlsplit(link).path.lower()), None)
        if not link:
            return None
        try:
            page = await self._fetcher.fetch(link)
        except FetchFailed:
            return None
        return HtmlPage(page) if page.status == 200 and is_html(page) else None

    def _check_structured_data(self) -> None:
        if not self._visit.html:
            self.skip(("LS-06",), self._visit.problem)
            return
        business = self._visit.html.structured_data.local_business
        if not business:
            self.record("LS-06", "failed", "No LocalBusiness structured data was found.")
            return
        missing = [name for name, is_present in (("address", business.has_address), ("telephone", business.has_telephone)) if not is_present]
        if missing:
            self.record("LS-06", "warning", f"Structured data of type {business.type} has no {' or '.join(missing)}.")
        else:
            self.record("LS-06", "passed", f"Structured data of type {business.type} has an address and a telephone number.")


def position_in(link: str) -> tuple[float, float] | None:
    match = re.search(r"!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)", link) or re.search(r"[@=](-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)", unquote_plus(link))
    if not match:
        return None
    latitude, longitude = float(match[1]), float(match[2])
    return (latitude, longitude) if abs(latitude) <= 90 and abs(longitude) <= 180 else None


def words_of(text: str) -> list[str]:
    return re.findall(r"\w+", re.sub(r"['’`]", "", text.casefold()))


def name_words(name: str) -> list[str]:
    words = words_of(name)
    return [word for word in words if word not in LEGAL_FORMS] or words


def name_similarity(first: str, second: str) -> float:
    first_words, second_words = name_words(first), name_words(second)
    if not first_words or not second_words:
        return 0
    shorter, longer = sorted((first_words, second_words), key=len)
    # “Joe’s Pizza” and “Joe’s Pizza Downtown” are the same name with an addition.
    if len(shorter) > 1 and set(shorter) <= set(longer):
        return 0.95
    return SequenceMatcher(None, " ".join(first_words), " ".join(second_words)).ratio()


def best_match(places: list[Place], name: str, website: str) -> Place | None:
    def rank(place: Place) -> tuple[bool, float]:
        similarity = name_similarity(name, place.name)
        has_same_website = has_same_host(place.website, website)
        required = SIMILARITY_WITH_SAME_WEBSITE if has_same_website else SIMILARITY_WITH_OTHER_WEBSITE if place.website else SIMILARITY_WITHOUT_WEBSITE
        return (has_same_website, similarity) if similarity >= required else (False, 0)

    best = max(places, key=rank, default=None)
    return best if best and rank(best)[1] > 0 else None


def has_same_host(first: str, second: str) -> bool:
    return bool(first) and (urlsplit(first).hostname or "").removeprefix("www.") == (urlsplit(second).hostname or "").removeprefix("www.")


def significant_digits(phone: str) -> str:
    """Countries write the same number with different prefixes, so only the last digits are compared."""
    return re.sub(r"\D", "", phone)[-9:]


def has_name(name: str, text: str) -> bool:
    return f" {' '.join(name_words(name))} " in f" {' '.join(word for word in words_of(text) if word not in LEGAL_FORMS)} "


def has_address(address: str, text: str) -> bool:
    """Street words can be shortened, so the house number and one other part of the first line are enough."""
    street = words_of(address.split(",")[0])
    words = words_of(text)
    numbers = [word for word in street if any(character.isdigit() for character in word)]
    names = [word for word in street if word not in numbers and len(word) > 3]
    if numbers and names:
        return any(numbers[0] == word and set(names) & set(words[max(0, index - 6) : index + 7]) for index, word in enumerate(words))
    return f" {' '.join(street)} " in f" {' '.join(words)} "
