"""Outbound requests under SG-1.

SG-1a to SG-1c run for every request, including each redirect target: the URL is checked,
the hostname is resolved, and the connection goes to the address that was checked. A second
DNS answer therefore cannot send the request to a private address.
"""

import asyncio
from dataclasses import dataclass
from urllib.parse import urljoin

import httpx
from redis import Redis

from app.core.url_validator import Resolver, UrlRejected, is_public_address, normalize_url, resolve_host

MAX_REDIRECTS = 5
REDIRECT_STATUSES = {301, 302, 303, 307, 308}
REQUEST_SECONDS = 15
MAX_BODY_BYTES = 5 * 1024 * 1024
REQUEST_GAP_MS = 1000


class FetchFailed(Exception):
    """The message is safe to show to the user."""


class TooManyRedirects(FetchFailed):
    pass


@dataclass(frozen=True)
class FetchedPage:
    url: str
    status: int
    headers: httpx.Headers
    body: bytes
    redirects: int
    links: dict

    @property
    def content_type(self) -> str:
        return self.headers.get("content-type", "").split(";")[0].strip().lower()


class PinnedTransport(httpx.AsyncBaseTransport):
    """Connects to the validated IP address with the original Host header and TLS server name."""

    def __init__(self, resolver: Resolver = resolve_host, inner: httpx.AsyncBaseTransport | None = None) -> None:
        self._resolver = resolver
        # Kept connections are grouped by IP address, so another website on the same address could reuse one.
        self._inner = inner or httpx.AsyncHTTPTransport(trust_env=False, limits=httpx.Limits(max_keepalive_connections=0))

    async def handle_async_request(self, request: httpx.Request) -> httpx.Response:
        hostname = request.url.raw_host.decode("ascii")
        try:
            addresses = await asyncio.to_thread(self._resolver, hostname)
        except (OSError, UnicodeError) as error:
            raise FetchFailed("The website address could not be found.") from error
        if not addresses or not all(is_public_address(address) for address in addresses):
            raise UrlRejected("The address does not lead to a public website.")
        address = min(addresses, key=lambda item: (":" in item, item))  # IPv4 first
        request.extensions = {**request.extensions, "sni_hostname": hostname}
        request.url = request.url.copy_with(host=address)
        return await self._inner.handle_async_request(request)

    async def aclose(self) -> None:
        await self._inner.aclose()


class SafeFetcher:
    def __init__(self, redis: Redis, user_agent: str, transport: httpx.AsyncBaseTransport | None = None) -> None:
        self._redis = redis
        self._transport = transport or PinnedTransport()
        self._headers = {"User-Agent": user_agent, "Accept-Encoding": "gzip, deflate"}

    async def aclose(self) -> None:
        await self._transport.aclose()

    async def fetch(self, url: str, follow_redirects: bool = True, read_body: bool = True) -> FetchedPage:
        redirects = 0
        while True:
            try:
                url = normalize_url(url)
            except UrlRejected as error:
                raise FetchFailed("The website leads to an address that cannot be opened.") from error
            page = await self._request(url, redirects, read_body)
            location = page.headers.get("location")
            if not follow_redirects or page.status not in REDIRECT_STATUSES or not location:
                return page
            redirects += 1
            if redirects > MAX_REDIRECTS:
                raise TooManyRedirects(f"The address redirects more than {MAX_REDIRECTS} times.")
            url = clean_link(url, location) or location

    async def _request(self, url: str, redirects: int, read_body: bool) -> FetchedPage:
        await self._wait_for_turn(httpx.URL(url).raw_host.decode("ascii"))
        try:
            # A new client for each request, so no cookie is ever sent back.
            client = httpx.AsyncClient(transport=self._transport, headers=self._headers, timeout=REQUEST_SECONDS, trust_env=False)
            async with asyncio.timeout(REQUEST_SECONDS), client.stream("GET", url) as response:
                body = await self._read(response) if read_body and response.status_code not in REDIRECT_STATUSES else b""
                return FetchedPage(url, response.status_code, response.headers, body, redirects, response.links)
        except TimeoutError as error:
            raise FetchFailed("The website did not respond in time.") from error
        except UrlRejected as error:
            raise FetchFailed(str(error)) from error
        except httpx.TimeoutException as error:
            raise FetchFailed("The website did not respond in time.") from error
        except (httpx.HTTPError, httpx.InvalidURL, httpx.StreamError) as error:
            if "CERTIFICATE_VERIFY_FAILED" in str(error):
                raise FetchFailed("The website’s security certificate is not valid.") from error
            raise FetchFailed("We could not connect to the website.") from error

    async def _read(self, response: httpx.Response) -> bytes:
        body = bytearray()
        async for chunk in response.aiter_bytes():
            body += chunk
            if len(body) > MAX_BODY_BYTES:
                raise FetchFailed("The response is larger than 5 MB.")
        return bytes(body)

    async def _wait_for_turn(self, hostname: str) -> None:
        """At most one request per second to each host, shared by all workers."""
        while not self._redis.set(f"audit-turn:{hostname}", 1, nx=True, px=REQUEST_GAP_MS):
            await asyncio.sleep(0.1)


def clean_link(base_url: str, link: str) -> str | None:
    """Turn a link from a page into a checked absolute URL, or None when it is not a web link."""
    try:
        return normalize_url(urljoin(base_url, link.strip()).replace(" ", "%20"))
    except ValueError:  # UrlRejected is a ValueError
        return None
