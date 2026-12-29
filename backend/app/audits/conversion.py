"""Finds conversion elements by keyword rules and verifies them without clicking (FR-33, FR-35).

The rules follow Section 2.4.12. Words are matched as whole words, because "book" is also a
part of "facebook.com", and "Quotes" is often a page with sayings. A trained detector can add candidates in Phase 7; the verifier stays.
"""

import re
from collections.abc import Iterable
from urllib.parse import unquote, urlsplit

from app.audits.browser import PageElement
from app.audits.checks import CheckState
from app.audits.fetcher import FetchFailed, SafeFetcher, TooManyRedirects
from app.audits.module import Verification
from app.audits.page import UNSAFE_LINK
from app.audits.visit import REFUSED_STATUSES

MAX_CANDIDATES = 5
UNNAMED = {"link": "link without text", "button": "button without text", "form": "form", "frame": "embedded page", "block": "section without text"}
MINIMUM_TRUST_TEXT = 20
MINIMUM_PHONE_DIGITS = 5
CONTACT = re.compile(r"\bcontact(?!less)", re.IGNORECASE)
# "Book" counts only as an action, because a bakery can sell a bread book.
BOOKING = re.compile(
    r"^book$|/book/?(?:\?|$)|\bbook (?:now|online|here|today|it|us|direct|a|an|your|my|the|this|table|room|appointment|consultation|call|demo|session|visit)\b"
    r"|\b(?:booking|bookings|booknow|bookonline|appointments?|reserv(?:e|ation|ations)|schedul(?:e|ing)|quote|quotation|(?:free|instant|get|request) quotes)\b", re.IGNORECASE)
PURCHASE_TEXT = re.compile(r"\badd to (?:cart|bag|basket)\b|\bbuy\b|\bcheckout\b", re.IGNORECASE)
PURCHASE_PATH = re.compile(r"/(?:cart|basket|checkout)(?:[/.?]|$)", re.IGNORECASE)
TRUST = re.compile(r"(?<![a-z])(?:testimonial|review|rating)s?(?![a-z])", re.IGNORECASE)
PHONE_FIELD = re.compile(r"^tel\b|phone|mobile", re.IGNORECASE)
EMAIL_FIELD = re.compile(r"^email\b|e-?mail", re.IGNORECASE)
BOOKING_HOSTS = ("calendly.com", "opentable.com", "resy.com", "booksy.com", "fresha.com", "acuityscheduling.com", "setmore.com", "zocdoc.com")
# Table 2.18 names these actions for the category.
CATEGORY_BOOKING = {
    "Restaurant": re.compile(r"(?<!pre-)\border(?:ing)?\b", re.IGNORECASE),
    "Law Firm": re.compile(r"\bconsultations?\b|\bcase (?:review|evaluation)\b", re.IGNORECASE),
    "Real Estate": re.compile(r"\bviewings?\b|\b[ei]nquir(?:e|y|ies)\b|\bvaluations?\b", re.IGNORECASE),
    "Digital Agency": re.compile(r"\bproposals?\b|\bconsultations?\b|\bestimates?\b", re.IGNORECASE),
}


def is_web_link(element: PageElement) -> bool:
    return element.href.lower().startswith(("http://", "https://"))


def address_text(element: PageElement) -> str:
    """The path of a link. The host is left out, because it names the website and not the action."""
    if not is_web_link(element):
        return element.href if element.href.startswith("#") else ""
    parts = urlsplit(element.href)
    return unquote(f"{parts.path}?{parts.query}").replace("_", " ").replace("-", " ")


def is_contact(element: PageElement) -> bool:
    if element.kind == "form":
        # A sign-in form or a newsletter box is not a way to contact the business.
        has_password = any(field.startswith("password") for field in element.fields)
        has_email = any(EMAIL_FIELD.search(field) for field in element.fields)
        has_phone = any(PHONE_FIELD.search(field) for field in element.fields)
        return not has_password and (has_phone or (has_email and len(element.fields) > 1))
    if element.kind == "link":
        return element.href.lower().startswith(("tel:", "mailto:")) or bool(CONTACT.search(element.text) or CONTACT.search(address_text(element)))
    return element.kind == "button" and bool(CONTACT.search(element.text))


def is_booking(element: PageElement, category: str | None) -> bool:
    if element.kind not in ("link", "button", "frame"):
        return False
    host = (urlsplit(element.href).hostname or "") if is_web_link(element) else ""
    if any(host == known or host.endswith(f".{known}") for known in BOOKING_HOSTS):
        return True
    extra = CATEGORY_BOOKING.get(category or "")
    return any(pattern.search(text) for pattern in (BOOKING, extra) if pattern for text in (element.text, address_text(element)))


def is_purchase(element: PageElement) -> bool:
    if element.kind == "link" and is_web_link(element) and PURCHASE_PATH.search(urlsplit(element.href).path):
        return True
    return element.kind in ("link", "button") and bool(PURCHASE_TEXT.search(element.text))


def is_trust(element: PageElement) -> bool:
    return element.kind == "block" and bool(TRUST.search(element.hint.replace("_", " ")))


def find_candidates(elements: Iterable[PageElement], code: str, category: str | None) -> list[PageElement]:
    rules = {"WO-06": is_contact, "WO-07": is_trust, "WO-08": lambda element: is_booking(element, category), "WO-09": is_purchase}
    candidates: dict[tuple[str, str], PageElement] = {}
    for element in elements:
        if rules[code](element):
            key = (element.kind, element.href or element.text)
            # The same link is often in a closed menu and in the footer.
            if key not in candidates or (element.visible and not candidates[key].visible):
                candidates[key] = element
    return sorted(candidates.values(), key=lambda element: not element.visible)[:MAX_CANDIDATES]


class ConversionPathVerifier:
    def __init__(self, fetcher: SafeFetcher) -> None:
        self._fetcher = fetcher

    async def verify(self, code: str, element: PageElement) -> Verification:
        state, reason = await self._judge(code, element)
        return Verification(code, element.ref, element.text[:80] or UNNAMED[element.kind], state, reason, element.href)

    async def _judge(self, code: str, element: PageElement) -> tuple[CheckState, str]:
        if not element.visible:
            return "not-checked", "is hidden until the visitor opens something"
        if not element.enabled:
            return "failed", "is disabled"
        if element.kind == "block":
            return ("passed", "is visible") if len(element.text) >= MINIMUM_TRUST_TEXT else ("not-checked", "has too little text")
        if element.kind == "form":
            return ("passed", "is visible and can be sent") if element.handled else ("not-checked", "does not show where it is sent")
        if element.kind == "button":
            if not element.handled:
                return "not-checked", "does not show where its form is sent"
            # Its text only says "contact". What it opens is unknown without a click.
            return ("not-checked", "cannot be tested without a click") if code == "WO-06" else ("passed", "is visible and enabled")
        return await self._judge_link(element)

    async def _judge_link(self, element: PageElement) -> tuple[CheckState, str]:
        address = element.href
        scheme = address.split(":")[0].lower()
        if scheme == "tel":
            return ("passed", "is a phone link") if len(re.sub(r"\D", "", address)) >= MINIMUM_PHONE_DIGITS else ("failed", "has no valid phone number")
        if scheme == "mailto":
            return ("passed", "is an email link") if re.match(r"[^@\s?]+@[^@\s?]+\.[^@\s?]+", unquote(address[7:])) else ("failed", "has no valid email address")
        if address.startswith("#"):
            return ("passed", "leads to a section of this page") if element.handled else ("not-checked", "cannot be tested without a click")
        if not is_web_link(element) or UNSAFE_LINK.search(address):
            return "not-checked", "cannot be tested without a click"
        try:
            status = (await self._fetcher.fetch(address, read_body=False)).status
        except TooManyRedirects:
            return "failed", "redirects too many times"
        except FetchFailed:
            return "not-checked", "could not be opened by the audit"
        if status in REFUSED_STATUSES:
            return "not-checked", f"refuses automated visits (status {status})"
        return ("failed", f"leads to an error (status {status})") if status >= 400 else ("passed", f"opens a page (status {status})")
