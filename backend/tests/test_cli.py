import pytest
from sqlalchemy import select

from app import cli
from app.models import AgencyUser
from tests.conftest import log_in


def enter_passwords(monkeypatch, *passwords):
    answers = iter(passwords)
    monkeypatch.setattr("getpass.getpass", lambda _: next(answers))


def test_creates_an_account_that_can_log_in(monkeypatch, anonymous_client, database):
    enter_passwords(monkeypatch, "a long passphrase", "a long passphrase")
    cli.run("create-user", "New@Agency.com", "New User", "New Agency")
    assert database.scalar(select(AgencyUser)).email == "new@agency.com"
    assert log_in(anonymous_client, email="new@agency.com", password="a long passphrase").status_code == 200


@pytest.mark.parametrize("passwords", [("short", "short"), ("a long passphrase", "a different one")])
def test_rejects_weak_or_mismatched_passwords(monkeypatch, database, passwords):
    enter_passwords(monkeypatch, *passwords)
    with pytest.raises(ValueError):
        cli.run("create-user", "new@agency.com", "New User", "New Agency")
    assert database.scalar(select(AgencyUser)) is None


def test_reset_and_disable_end_sessions(monkeypatch, client):
    enter_passwords(monkeypatch, "a replacement passphrase", "a replacement passphrase")
    cli.run("reset-password", "alex@agency.com")
    assert client.get("/api/auth/me").status_code == 401
    assert log_in(client, password="a replacement passphrase").status_code == 200
    cli.run("disable-user", "alex@agency.com")
    assert client.get("/api/auth/me").status_code == 401
    cli.run("enable-user", "alex@agency.com")
    assert log_in(client, password="a replacement passphrase").status_code == 200
