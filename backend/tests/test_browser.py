"""Opens a local test page in a real browser, through the filtering proxy (SG-1e, NFR-05)."""

import asyncio

import pytest

from app.audits.browser import BrowserUnavailable, render_page
from app.audits.conversion import find_candidates
from app.audits.egress_proxy import EgressProxy
from app.audits.fetcher import FetchFailed

PUBLIC_IP = "93.184.215.14"
PRIVATE_HOSTS = {"internal.example": "10.0.0.5", "metadata.example": "169.254.169.254", "localhost": "127.0.0.1", "127.0.0.1": "127.0.0.1", "169.254.169.254": "169.254.169.254"}
PAGE = b"""<!doctype html><html><head><meta name="viewport" content="width=device-width"></head><body>
<nav style="position:absolute;left:-400px;width:300px"><a href="/contact">Contact</a></nav>
<a href="tel:+13035550148">Call us</a><a href="/old" style="display:none">Contact the old shop</a>
<form id="ask"><input type="email" name="email"><textarea name="message"></textarea><button>Send</button></form>
<form id="silent"><input type="tel" name="phone"></form>
<section class="customer-reviews" style="margin-top:3000px;opacity:0">Great bread and friendly staff every day.</section>
<img src="http://internal.example/a.png"><img src="http://169.254.169.254/latest/meta-data"><img src="http://localhost:PORT/secret">
<iframe src="http://metadata.example/"></iframe><img src="http://127.0.0.1:PORT/secret"><img src="http://shop.example:6379/"><link rel="stylesheet" href="/big.css">
<script>
  document.getElementById('ask').addEventListener('submit', () => {});
  new IntersectionObserver((seen) => seen.forEach((item) => { if (item.isIntersecting) item.target.style.opacity = 1; })).observe(document.querySelector('section'));
  document.body.insertAdjacentHTML('beforeend', '<h1>Built with JavaScript</h1>');
  try { new WebSocket('ws://internal.example/socket'); } catch {}
  fetch('/leave').catch(() => {});
</script></body></html>"""


def open_page(answers=None):
    """A website on this computer that the proxy sees as public."""
    requests: list[str] = []

    async def serve(reader, writer):
        try:
            head = (await reader.readuntil(b"\r\n\r\n")).decode()
        except asyncio.IncompleteReadError:  # the browser asked for HTTPS
            writer.close()
            return
        path = head.split(" ")[1]
        requests.append(path)
        port = writer.get_extra_info("sockname")[1]
        content = {"/": PAGE.replace(b"PORT", str(port).encode()), "/big.css": b" " * 200_000}.get(path, b"")
        location = {"/leave": "Location: http://internal.example/stolen\r\n", **(answers or {})}.get(path)
        kind = "text/css" if path.endswith("css") else "text/html"
        writer.write(f"HTTP/1.1 {'302 Found' if location else '200 OK'}\r\nContent-Type: {kind}\r\nContent-Length: {len(content)}\r\n{location or ''}Connection: close\r\n\r\n".encode() + content)
        await writer.drain()
        writer.close()

    async def run():
        server = await asyncio.start_server(serve, "127.0.0.1", 0)
        port = server.sockets[0].getsockname()[1]
        connected = []

        async def connect(address, requested_port):
            connected.append((address, requested_port))
            return await asyncio.open_connection("127.0.0.1", port)

        proxy = EgressProxy(lambda host: [PRIVATE_HOSTS.get(host, PUBLIC_IP)], connect)
        try:
            return await render_page("http://shop.example/", "Test-Bot/1.0", proxy=proxy), proxy, requests, connected
        finally:
            server.close()

    try:
        return asyncio.run(run())
    except BrowserUnavailable:
        pytest.skip("No supported browser is installed.")


def test_the_page_is_read_like_a_phone_and_private_addresses_stay_closed():
    page, proxy, requests, connected = open_page()
    assert (page.status, page.is_loaded) == (200, True) and "Built with JavaScript" in page.html
    assert 200_000 < page.downloaded_bytes < 260_000

    assert {address for address, port in connected if port == 80} == {PUBLIC_IP}
    assert not any("secret" in path or "stolen" in path for path in requests)
    blocked = " ".join(proxy.blocked_hosts)
    assert all(host in blocked for host in ("internal.example/a.png", "internal.example/stolen", "internal.example:80", "169.254.169.254", "metadata.example", "localhost:", "127.0.0.1:", ":6379"))

    contacts = {(item.kind, item.text or item.fields[0].split()[0]): item for item in find_candidates(page.elements, "WO-06", None)}
    assert contacts["link", "Call us"].visible
    assert not contacts["link", "Contact"].visible  # an off-screen menu
    assert not contacts["link", "Contact the old shop"].visible
    assert contacts["form", "Send"].handled and not contacts["form", "tel"].handled
    [reviews] = find_candidates(page.elements, "WO-07", None)
    assert reviews.visible and "friendly staff" in reviews.text


def test_a_page_that_moves_to_a_private_address_is_not_opened():
    try:
        page = open_page({"/": "Location: http://169.254.169.254/latest\r\n"})[0]
    except FetchFailed:
        return
    assert page.status == 403


def test_the_proxy_checks_the_address_it_connects_to():
    async def ask(request, addresses):
        connected = []

        async def connect(address, port):
            connected.append(address)
            raise OSError

        async with EgressProxy(lambda _: addresses, connect) as proxy:
            reader, writer = await asyncio.open_connection("127.0.0.1", int(proxy.address.rsplit(":")[-1]))
            writer.write(request)
            answer = await reader.read()
            writer.close()
            return answer[:12], connected

    refused = b"HTTP/1.1 403"
    tunnel = b"CONNECT shop.example:443 HTTP/1.1\r\n\r\n"
    assert asyncio.run(ask(tunnel, [PUBLIC_IP])) == (b"", [PUBLIC_IP])
    assert asyncio.run(ask(tunnel, [PUBLIC_IP, "127.0.0.1"])) == (refused, [])
    for request in (b"CONNECT shop.example:22 HTTP/1.1\r\n\r\n", b"GET ftp://shop.example/ HTTP/1.1\r\n\r\n", b"GET / HTTP/1.1\r\n\r\n", b"CONNECT a:b@shop.example:443 HTTP/1.1\r\n\r\n"):
        assert asyncio.run(ask(request, [PUBLIC_IP])) == (refused, [])
