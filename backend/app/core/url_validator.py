"""SG-1a (syntax) and SG-1b (public address) checks for submitted URLs.

This is only the fast pre-check at submission. The audit worker must resolve again,
connect to the address it validated (SG-1c), and recheck every redirect (SG-1d).
"""

import ipaddress
import socket
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeoutError
from urllib.parse import urlsplit, urlunsplit

ALLOWED_PORTS = {None, 80, 443}
DEFAULT_PORTS = {"http": 80, "https": 443}
MAX_URL_LENGTH = 2048
NAT64_PREFIX = ipaddress.ip_network("64:ff9b::/96")

Resolver = Callable[[str], list[str]]
_dns_threads = ThreadPoolExecutor(max_workers=8, thread_name_prefix="dns")


class UrlRejected(ValueError):
    """The message is safe to show to the user."""


def normalize_url(value: str) -> str:
    """Apply SG-1a and return the canonical form of the URL."""
    url = value.strip()
    if not url or len(url) > MAX_URL_LENGTH or "\\" in url or any(char.isspace() or not char.isprintable() for char in url):
        raise UrlRejected("Enter a valid website URL.")
    try:
        parts = urlsplit(url)
        port = parts.port
        hostname = (parts.hostname or "").rstrip(".")
        has_credentials = parts.username is not None or parts.password is not None
        if ":" not in hostname:
            hostname = hostname.encode("idna").decode("ascii").lower()
    except ValueError as error:
        raise UrlRejected("Enter a valid website URL.") from error
    if parts.scheme not in DEFAULT_PORTS:
        raise UrlRejected("The website URL must start with http:// or https://.")
    if not hostname:
        raise UrlRejected("Enter a valid website URL.")
    if has_credentials:
        raise UrlRejected("Remove the username and password from the website URL.")
    if port not in ALLOWED_PORTS:
        raise UrlRejected("The website URL must use port 80 or 443.")

    netloc = f"[{hostname}]" if ":" in hostname else hostname
    if port and port != DEFAULT_PORTS[parts.scheme]:
        netloc = f"{netloc}:{port}"
    return urlunsplit((parts.scheme, netloc, parts.path or "/", parts.query, ""))


def is_public_address(address: str) -> bool:
    ip = ipaddress.ip_address(address.split("%")[0])
    if isinstance(ip, ipaddress.IPv6Address):
        # These formats carry an IPv4 address that must be public as well.
        embedded = ip.ipv4_mapped or ip.sixtofour or (ip.teredo[1] if ip.teredo else None)
        if ip in NAT64_PREFIX:
            embedded = ipaddress.IPv4Address(int(ip) & 0xFFFFFFFF)
        if embedded:
            return is_public_address(str(embedded))
        if ip.is_site_local:
            return False
    return ip.is_global and not (ip.is_multicast or ip.is_reserved or ip.is_unspecified or ip.is_loopback or ip.is_link_local)


def resolve_host(hostname: str) -> list[str]:
    return list({entry[4][0] for entry in socket.getaddrinfo(hostname, None, type=socket.SOCK_STREAM)})


def check_public_url(value: str, timeout: float = 5, resolver: Resolver = resolve_host) -> str:
    """Apply SG-1a and SG-1b without contacting the website. Returns the normalized URL."""
    normalized_url = normalize_url(value)
    hostname = urlsplit(normalized_url).hostname or ""
    try:
        addresses = _dns_threads.submit(resolver, hostname).result(timeout=timeout)
    except (OSError, UnicodeError, FutureTimeoutError) as error:
        raise UrlRejected("We could not find this website. Check the address.") from error
    if not addresses or not all(is_public_address(address) for address in addresses):
        raise UrlRejected("The website must have a public internet address.")
    return normalized_url
