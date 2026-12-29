"""Filtering proxy for the browser (SG-1e).

The browser sends every request through this proxy: pages, scripts, images, frames, and
WebSockets. The proxy applies SG-1a to SG-1c to each one and connects to the address it
checked. A redirect is a new request from the browser, so it is checked as well (SG-1d).
"""

import asyncio
from collections.abc import Awaitable, Callable
from urllib.parse import urlsplit

from app.core.url_validator import Resolver, UrlRejected, is_public_address, normalize_url, resolve_host

CONNECT_SECONDS = 15
MAX_HEADER_BYTES = 64 * 1024
MAX_DOWNLOAD_BYTES = 30 * 1024 * 1024
CHUNK_BYTES = 64 * 1024
# Chrome sends these requests itself. Autofill would tell Google about the forms on the page.
BROWSER_SERVICE_HOSTS = {
    "content-autofill.googleapis.com", "update.googleapis.com", "optimizationguide-pa.googleapis.com", "accounts.google.com", "safebrowsing.googleapis.com",
}
Connect = Callable[[str, int], Awaitable[tuple[asyncio.StreamReader, asyncio.StreamWriter]]]


class EgressProxy:
    def __init__(self, resolver: Resolver = resolve_host, connect: Connect = asyncio.open_connection) -> None:
        self._resolver = resolver
        self._connect = connect
        self._server: asyncio.Server | None = None
        self._tasks: set[asyncio.Task] = set()
        self.downloaded_bytes = 0
        self.blocked_hosts: set[str] = set()

    @property
    def address(self) -> str:
        assert self._server
        return f"http://127.0.0.1:{self._server.sockets[0].getsockname()[1]}"

    async def __aenter__(self) -> "EgressProxy":
        self._server = await asyncio.start_server(self._accept, "127.0.0.1", 0, limit=MAX_HEADER_BYTES)
        return self

    async def __aexit__(self, *_: object) -> None:
        assert self._server
        self._server.close()
        for task in self._tasks:
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)

    async def _accept(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        task = asyncio.current_task()
        assert task
        self._tasks.add(task)
        try:
            await self._serve(reader, writer)
        except (OSError, EOFError, TimeoutError, asyncio.LimitOverrunError, asyncio.CancelledError):
            pass  # the browser sees a closed connection
        finally:
            self._tasks.discard(task)
            writer.close()

    async def _serve(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        head = await asyncio.wait_for(reader.readuntil(b"\r\n\r\n"), CONNECT_SECONDS)
        request_line, *headers = head.decode("latin-1").split("\r\n")[:-2]
        method, _, rest = request_line.partition(" ")
        target = rest.rpartition(" ")[0]
        is_tunnel = method == "CONNECT"
        try:
            url = urlsplit(normalize_url(f"{'http' if target.endswith(':80') else 'https'}://{target}/" if is_tunnel else target))
            if not is_tunnel and url.scheme != "http":
                raise UrlRejected("Only http requests can be sent without a tunnel.")
            address = await self._public_address(url.hostname or "")
        except (UrlRejected, OSError, UnicodeError):
            self.blocked_hosts.add(target)
            writer.write(b"HTTP/1.1 403 Forbidden\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
            await writer.drain()
            return

        port = url.port or (443 if url.scheme == "https" else 80)
        website_reader, website_writer = await asyncio.wait_for(self._connect(address, port), CONNECT_SECONDS)
        try:
            if is_tunnel:
                writer.write(b"HTTP/1.1 200 Connection established\r\n\r\n")
                await writer.drain()
            else:
                kept = [line for line in headers if line.split(":")[0].lower() not in ("proxy-connection", "proxy-authorization", "connection")]
                path = f"{url.path or '/'}{'?' + url.query if url.query else ''}"
                website_writer.write("\r\n".join([f"{method} {path} HTTP/1.1", *kept, "Connection: close", "", ""]).encode("latin-1"))
                await website_writer.drain()
            await self._relay(reader, writer, website_reader, website_writer)
        finally:
            website_writer.close()

    async def _public_address(self, hostname: str) -> str:
        if hostname in BROWSER_SERVICE_HOSTS:
            raise UrlRejected("This request does not come from the page.")
        addresses = await asyncio.wait_for(asyncio.to_thread(self._resolver, hostname), CONNECT_SECONDS)
        if not addresses or not all(is_public_address(address) for address in addresses):
            raise UrlRejected("The address does not lead to a public website.")
        return min(addresses, key=lambda item: (":" in item, item))  # IPv4 first

    async def _relay(
        self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter,
        website_reader: asyncio.StreamReader, website_writer: asyncio.StreamWriter,
    ) -> None:
        async def send() -> None:
            while data := await reader.read(CHUNK_BYTES):
                website_writer.write(data)
                await website_writer.drain()

        async def receive() -> None:
            while data := await website_reader.read(CHUNK_BYTES):
                self.downloaded_bytes += len(data)
                if self.downloaded_bytes > MAX_DOWNLOAD_BYTES:
                    return
                writer.write(data)
                await writer.drain()

        directions = [asyncio.create_task(send()), asyncio.create_task(receive())]
        try:
            done, _ = await asyncio.wait(directions, return_when=asyncio.FIRST_COMPLETED)
            for task in done:
                task.result()
        finally:
            for task in directions:
                task.cancel()
            await asyncio.gather(*directions, return_exceptions=True)
