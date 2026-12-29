import time

import pytest
from fastapi.testclient import TestClient

from app.core.redis_client import get_redis
from tests.conftest import ORIGIN, PASSWORD, log_in


def test_login_sets_a_protected_cookie_and_returns_the_user(anonymous_client, user):
    response = log_in(anonymous_client, email=" ALEX@agency.com ")
    assert response.json()["user"] == {"id": str(user.id), "email": "alex@agency.com", "fullName": "Alex Morgan"}
    cookie = response.headers["set-cookie"].lower()
    assert all(part in cookie for part in ("httponly", "secure", "samesite=lax"))
    assert anonymous_client.get("/api/auth/me").status_code == 200


def test_unknown_email_wrong_password_and_disabled_account_look_the_same(anonymous_client, user, database):
    wrong_password = log_in(anonymous_client, password="wrong")
    unknown_email = log_in(anonymous_client, email="nobody@agency.com")
    user.is_active = False
    database.commit()
    disabled = log_in(anonymous_client)
    assert wrong_password.status_code == unknown_email.status_code == disabled.status_code == 401
    assert wrong_password.json() == unknown_email.json() == disabled.json()


def test_five_failures_lock_the_account_even_for_the_right_password(anonymous_client, user):
    assert [log_in(anonymous_client, password="wrong").status_code for _ in range(6)] == [401] * 5 + [429]
    assert log_in(anonymous_client).status_code == 429
    assert all(0 < get_redis().ttl(key) <= 900 for key in get_redis().keys("login-failures:*"))


def test_an_ip_address_is_locked_across_different_accounts(anonymous_client, user):
    for number in range(5):
        log_in(anonymous_client, email=f"user{number}@agency.com")
    assert log_in(anonymous_client).status_code == 429


def test_a_successful_login_resets_the_failure_count(anonymous_client, user):
    for _ in range(2):
        for _ in range(4):
            log_in(anonymous_client, password="wrong")
        assert log_in(anonymous_client).status_code == 200


def test_logout_ends_the_session_on_the_server(client):
    token = client.cookies["auditflow_session"]
    assert client.post("/api/auth/logout").status_code == 204
    client.cookies.set("auditflow_session", token)
    assert client.get("/api/auth/me").status_code == 401


def test_sessions_expire_when_idle_and_after_eight_hours(client):
    redis = get_redis()
    [key] = redis.keys("session:*")
    redis.expire(key, 5)
    client.get("/api/auth/me")
    assert 1790 <= redis.ttl(key) <= 1800
    redis.hset(key, "expires_at", int(time.time()) + 60)
    client.get("/api/auth/me")
    assert redis.ttl(key) <= 60
    redis.hset(key, "expires_at", int(time.time()) - 1)
    assert client.get("/api/auth/me").status_code == 401


def test_the_session_token_is_not_stored_in_redis(client):
    assert not get_redis().keys(f"*{client.cookies['auditflow_session']}*")


@pytest.mark.parametrize("csrf_token", ["", "wrong", "é"])
def test_changes_need_the_csrf_token(client, csrf_token):
    assert client.post("/api/auth/logout", headers={"X-CSRF-Token": csrf_token.encode()}).status_code == 403
    assert client.get("/api/auth/me").status_code == 200


def test_other_origins_cannot_send_changes(anonymous_client, user):
    credentials = {"email": user.email, "password": PASSWORD}
    assert anonymous_client.post("/api/auth/login", json=credentials, headers={"Origin": "https://evil.example"}).status_code == 403
    assert anonymous_client.post("/api/auth/login", json=credentials, headers={"Origin": ORIGIN}).status_code == 200


def test_changing_the_password_ends_other_sessions_only(client):
    other_client = TestClient(client.app, base_url="https://testserver")
    log_in(other_client)
    change = {"currentPassword": PASSWORD, "newPassword": "another long passphrase"}
    assert client.post("/api/auth/password", json={**change, "currentPassword": "wrong"}).status_code == 400
    assert client.post("/api/auth/password", json={**change, "newPassword": PASSWORD}).status_code == 400
    assert client.post("/api/auth/password", json=change).status_code == 204
    assert client.get("/api/auth/me").status_code == 200
    assert other_client.get("/api/auth/me").status_code == 401
    assert log_in(other_client).status_code == 401
    assert log_in(other_client, password="another long passphrase").status_code == 200


def test_validation_errors_never_repeat_the_password(client):
    response = client.post("/api/auth/password", json={"currentPassword": PASSWORD, "newPassword": "secret"})
    assert response.status_code == 422
    assert response.json()["fields"] == [{"field": "newPassword", "message": "Use at least 12 characters for your password."}]
    assert "secret" not in response.text and PASSWORD not in response.text


def test_a_disabled_account_loses_access_immediately(client, user, database):
    user.is_active = False
    database.commit()
    assert client.get("/api/auth/me").status_code == 401
