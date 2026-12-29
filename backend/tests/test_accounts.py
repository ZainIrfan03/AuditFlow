from app.models import AgencyUser, Workspace
from tests.conftest import PASSWORD, log_in, read_email_token, read_emails

REGISTRATION = {"fullName": "Sam Lee", "email": "Sam@Studio.com", "workspaceName": "Lee Studio", "password": PASSWORD}


def register(client, **changes):
    return client.post("/api/auth/register", json={**REGISTRATION, **changes})


def confirm(client, token):
    return client.post("/api/auth/register/confirm", json={"token": token})


def test_registration_needs_a_confirmed_email(anonymous_client, database):
    assert register(anonymous_client).status_code == 202
    assert database.query(AgencyUser).count() == database.query(Workspace).count() == 0
    assert log_in(anonymous_client, email="sam@studio.com").status_code == 401
    token = read_email_token()
    assert confirm(anonymous_client, "wrong").status_code == 400
    assert confirm(anonymous_client, token).status_code == 204
    assert confirm(anonymous_client, token).status_code == 400
    assert log_in(anonymous_client, email="sam@studio.com").status_code == 200
    workspace = anonymous_client.get("/api/workspace").json()
    assert (workspace["settings"]["agencyName"], workspace["leadForm"]["isPublished"]) == ("Lee Studio", False)


def test_registration_does_not_reveal_existing_accounts(anonymous_client, user):
    known = register(anonymous_client, email=user.email)
    [notice] = read_emails()
    unknown = register(anonymous_client)
    assert (known.status_code, known.content) == (unknown.status_code, unknown.content)
    assert "already have an" in notice and "#token=" not in notice


def test_only_the_first_confirmed_link_creates_an_account(anonymous_client, database):
    register(anonymous_client)
    register(anonymous_client, workspaceName="Second")
    tokens = [text.split("#token=")[1].split()[0] for text in read_emails()]
    assert [confirm(anonymous_client, token).status_code for token in tokens] == [204, 400]
    assert database.query(Workspace).count() == 1


def test_registration_rejects_weak_details_and_repeated_requests(anonymous_client):
    for changes in ({"password": "short"}, {"email": "invalid"}, {"workspaceName": " "}, {"fullName": ""}):
        assert register(anonymous_client, **changes).status_code == 422
    assert [register(anonymous_client).status_code for _ in range(6)] == [202] * 5 + [429]


def test_password_reset_works_once_and_ends_sessions(client):
    assert client.post("/api/auth/password-reset", json={"email": "ALEX@agency.com"}).status_code == 202
    reset = {"token": read_email_token(), "newPassword": "a replacement passphrase"}
    assert client.post("/api/auth/password-reset/confirm", json={**reset, "newPassword": "short"}).status_code == 422
    assert client.post("/api/auth/password-reset/confirm", json=reset).status_code == 204
    assert client.get("/api/auth/me").status_code == 401
    assert client.post("/api/auth/password-reset/confirm", json=reset).status_code == 400
    assert log_in(client).status_code == 401
    assert log_in(client, password="a replacement passphrase").status_code == 200


def test_changing_the_password_cancels_older_reset_links(client):
    client.post("/api/auth/password-reset", json={"email": "alex@agency.com"})
    client.post("/api/auth/password", json={"currentPassword": PASSWORD, "newPassword": "another long passphrase"})
    reset = {"token": read_email_token(), "newPassword": "a replacement passphrase"}
    assert client.post("/api/auth/password-reset/confirm", json=reset).status_code == 400


def test_password_reset_does_not_reveal_unknown_or_disabled_accounts(anonymous_client, user, database):
    user.is_active = False
    database.commit()
    for email in (user.email, "nobody@agency.com"):
        assert anonymous_client.post("/api/auth/password-reset", json={"email": email}).status_code == 202
    assert read_emails() == []


def test_invalid_email_message_is_plain(client):
    response = client.post(
        "/api/auth/register",
        json={"fullName": "Owner", "email": "owner@agency.invalid", "workspaceName": "Agency", "password": "correct horse battery"},
    )
    assert response.status_code == 422
    assert response.json()["fields"] == [{"field": "email", "message": "Enter a valid email address."}]
