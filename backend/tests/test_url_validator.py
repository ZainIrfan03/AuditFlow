import time

import pytest

from app.core.url_validator import UrlRejected, check_public_url, is_public_address, normalize_url


@pytest.mark.parametrize("url, expected", [
    ("https://Example.com", "https://example.com/"),
    (" http://example.com:80/a?b=1#part ", "http://example.com/a?b=1"),
    ("http://example.com:443/", "http://example.com:443/"),
    ("https://example.com./", "https://example.com/"),
    ("https://bücher.example/", "https://xn--bcher-kva.example/"),
])
def test_normalizes_supported_urls(url, expected):
    assert normalize_url(url) == expected


@pytest.mark.parametrize("url", [
    "", "example.com", "ftp://example.com", "file:///etc/passwd", "javascript:alert(1)", "data:text/html,x", "ws://example.com",
    "https://user:secret@example.com", "https://@example.com", "https://example.com:8443", "https://example.com:0", "https://example.com:99999",
    "https://", "https://exa mple.com", "https://example.com\\@127.0.0.1", "https://exam\nple.com", "https://[::1", "https://a..b", "https://example.com/" + "a" * 2048,
])
def test_rejects_unsafe_syntax(url):
    with pytest.raises(UrlRejected):
        normalize_url(url)


@pytest.mark.parametrize("address", [
    "127.0.0.1", "10.0.0.1", "172.16.0.1", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0", "224.0.0.1", "240.0.0.1", "255.255.255.255",
    "::1", "::", "fe80::1", "fe80::1%eth0", "fc00::1", "fec0::1", "ff02::1", "::ffff:127.0.0.1", "::ffff:169.254.169.254",
    "2002:7f00:1::", "64:ff9b::7f00:1", "64:ff9b::a9fe:a9fe",
])
def test_blocks_non_public_addresses(address):
    assert not is_public_address(address)


@pytest.mark.parametrize("address", ["93.184.215.14", "2606:4700:4700::1111", "::ffff:8.8.8.8"])
def test_allows_public_addresses(address):
    assert is_public_address(address)


@pytest.mark.parametrize("url", ["http://127.0.0.1", "http://2130706433/", "http://0x7f.1/", "http://[::1]/", "http://localhost/"])
def test_blocks_every_spelling_of_loopback_with_the_real_resolver(url):
    with pytest.raises(UrlRejected):
        check_public_url(url)


def test_rejects_a_host_when_any_address_is_private():
    with pytest.raises(UrlRejected):
        check_public_url("https://example.com", resolver=lambda _: ["93.184.215.14", "10.0.0.1"])


def test_gives_up_on_slow_dns():
    with pytest.raises(UrlRejected):
        check_public_url("https://example.com", timeout=0.05, resolver=lambda _: time.sleep(0.3) or ["93.184.215.14"])
