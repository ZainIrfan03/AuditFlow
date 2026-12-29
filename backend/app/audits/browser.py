"""Opens a page in a real browser as a phone would (FR-08, FR-34). It never clicks or submits anything."""

import asyncio
import os
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from playwright.async_api import Browser, Error, Page, Playwright, async_playwright

from app.audits.egress_proxy import EgressProxy
from app.audits.fetcher import MAX_BODY_BYTES, FetchFailed

VIEWPORT = {"width": 390, "height": 844}
TOTAL_SECONDS = 90
OPEN_SECONDS = 30
LOAD_SECONDS = 20
QUIET_SECONDS = 4
MAX_SCROLLS = 20
ELEMENT_KINDS = ("link", "button", "form", "frame", "block")
ELEMENTS_SCRIPT = Path(__file__).with_name("page_elements.js").read_text(encoding="utf-8")
# Remembers which elements listen for a form submission, because a page cannot be asked later.
LISTENER_SCRIPT = """(() => {
  const listeners = new WeakSet(), add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, ...options) {
    if (type === 'submit') listeners.add(this ?? window);
    return add.call(this, type, ...options);
  };
  Object.defineProperty(window, '__auditHasSubmit', { value: (target) => listeners.has(target) });
})()"""
BROWSER_ARGUMENTS = [
    "--proxy-bypass-list=<-loopback>",  # without this, addresses of this computer would skip the proxy
    "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1",  # only the proxy looks up names
    "--force-webrtc-ip-handling-policy=disable_non_proxied_udp", "--disable-quic", "--disable-component-update",
]
# The browser gets no database address, password, or API key.
SHARED_ENVIRONMENT = {
    "PATH", "HOME", "LANG", "TMPDIR", "TEMP", "TMP", "SYSTEMROOT", "SYSTEMDRIVE", "WINDIR", "COMSPEC", "USERPROFILE", "LOCALAPPDATA", "APPDATA",
    "PROGRAMFILES", "PROGRAMFILES(X86)", "PROGRAMDATA", "NUMBER_OF_PROCESSORS", "PROCESSOR_ARCHITECTURE", "OS", "PLAYWRIGHT_BROWSERS_PATH",
}


class BrowserUnavailable(FetchFailed):
    """No supported browser is installed."""


@dataclass(frozen=True)
class PageElement:
    ref: str
    kind: str
    text: str
    href: str
    hint: str
    fields: tuple[str, ...]
    visible: bool
    enabled: bool
    handled: bool


@dataclass(frozen=True)
class RenderedPage:
    url: str
    status: int
    html: str
    downloaded_bytes: int
    is_loaded: bool
    elements: tuple[PageElement, ...]


Render = Callable[[str], Awaitable[RenderedPage]]


async def render_page(url: str, user_agent: str, channel: str = "", proxy: EgressProxy | None = None) -> RenderedPage:
    try:
        async with asyncio.timeout(TOTAL_SECONDS), proxy or EgressProxy() as egress, async_playwright() as playwright:
            browser = await launch(playwright, egress.address, channel)
            try:
                return await read_page(browser, egress, url, user_agent)
            finally:
                await browser.close()
    except TimeoutError as error:
        raise FetchFailed("The page did not finish opening in the browser.") from error
    except Error as error:
        raise FetchFailed("The page could not be opened in the browser.") from error


async def launch(playwright: Playwright, proxy_address: str, channel: str) -> Browser:
    """Uses the configured browser, or the first one that is installed."""
    environment = {name: value for name, value in os.environ.items() if name.upper() in SHARED_ENVIRONMENT}
    for candidate in [channel] if channel else ["chrome", "msedge", "chromium"]:
        try:
            return await playwright.chromium.launch(
                channel=candidate, chromium_sandbox=True, proxy={"server": proxy_address}, args=BROWSER_ARGUMENTS, env=environment,
            )
        except Error as error:
            if "is not found" not in error.message and "Executable doesn't exist" not in error.message:
                raise
    raise BrowserUnavailable("The browser that opens pages is not installed.")


async def read_page(browser: Browser, egress: EgressProxy, url: str, user_agent: str) -> RenderedPage:
    context = await browser.new_context(
        viewport=VIEWPORT, is_mobile=True, has_touch=True, service_workers="block", accept_downloads=False, locale="en-US",
        user_agent=f"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/{browser.version.split('.')[0]}.0.0.0 Mobile Safari/537.36 {user_agent}",
    )
    await context.add_init_script(LISTENER_SCRIPT)
    page = await context.new_page()
    start_bytes = egress.downloaded_bytes
    response = await page.goto(url, wait_until="domcontentloaded", timeout=OPEN_SECONDS * 1000)
    if response is None:
        raise FetchFailed("The page could not be opened in the browser.")
    is_loaded = await wait_for(page, "load", LOAD_SECONDS)
    await wait_for(page, "networkidle", QUIET_SECONDS)
    downloaded_bytes = egress.downloaded_bytes - start_bytes
    await scroll_through(page)
    html = await page.content()
    if len(html) > MAX_BODY_BYTES:
        raise FetchFailed("The page is larger than 5 MB.")
    elements = await page.evaluate(ELEMENTS_SCRIPT)
    return RenderedPage(page.url, response.status, html, downloaded_bytes, is_loaded, to_elements(elements))


async def wait_for(page: Page, state: Any, seconds: float) -> bool:
    try:
        await page.wait_for_load_state(state, timeout=seconds * 1000)
    except Error:
        return False
    return True


async def scroll_through(page: Page) -> None:
    """Many pages show a section only when the visitor reaches it."""
    await page.evaluate(
        """async (steps) => {
          for (let step = 0; step < steps && scrollY + innerHeight < document.documentElement.scrollHeight; step += 1) {
            scrollBy({ top: innerHeight * 0.9, behavior: 'instant' });
            await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 100))));
          }
          scrollTo({ top: 0, behavior: 'instant' });
          await new Promise((done) => setTimeout(done, 400));
        }""", MAX_SCROLLS,
    )


def to_elements(found: Any) -> tuple[PageElement, ...]:
    """A page can change its own JavaScript, so nothing about the shape of the answer is trusted."""
    elements = []
    for item in (found if isinstance(found, list) else [])[:1000]:
        if isinstance(item, dict) and item.get("kind") in ELEMENT_KINDS:
            fields = item.get("fields")
            texts = {name: str(item.get(name) or "")[:2048] for name in ("ref", "kind", "text", "href", "hint")}
            flags = {name: item.get(name) is True for name in ("visible", "enabled", "handled")}
            elements.append(PageElement(**texts, **flags, fields=tuple(str(field)[:300] for field in fields[:50]) if isinstance(fields, list) else ()))
    return tuple(elements)
