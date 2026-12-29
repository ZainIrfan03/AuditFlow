import os
import socket
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

from scripts.dev_services import run_postgres, run_redis

PASSWORD = "a unique passphrase"
ORIGIN = "http://localhost:5173"


def free_port() -> int:
    with socket.socket() as listener:
        listener.bind(("127.0.0.1", 0))
        return listener.getsockname()[1]


@pytest.fixture(scope="session", autouse=True)
def services(tmp_path_factory):
    with run_postgres("test-postgres", free_port(), "auditflow_test") as database_url, run_redis(free_port()) as redis_url:
        os.environ.update(DATABASE_URL=database_url, REDIS_URL=redis_url, ALLOWED_ORIGINS=f'["{ORIGIN}"]', COOKIE_SECURE="true",
                          EMAIL_MODE="file", EMAIL_FOLDER=str(tmp_path_factory.mktemp("emails")))
        from app.core.database import get_engine

        config = Config(Path(__file__).parent.parent / "alembic.ini")
        command.upgrade(config, "head")
        command.check(config)  # fails when the models and migrations differ
        yield
        get_engine().dispose()


@pytest.fixture(autouse=True)
def clean_data(services):
    from app.core.database import get_engine
    from app.core.redis_client import get_redis

    with get_engine().begin() as connection:
        connection.execute(text("TRUNCATE workspaces CASCADE"))
    get_redis().flushall()
    for saved_email in Path(os.environ["EMAIL_FOLDER"]).iterdir():
        saved_email.unlink()


def read_emails() -> list[str]:
    return [saved_email.read_text(encoding="utf-8") for saved_email in Path(os.environ["EMAIL_FOLDER"]).iterdir()]


def read_email_token() -> str:
    [text] = read_emails()
    return text.split("#token=")[1].split()[0]


@pytest.fixture
def other_client(anonymous_client, database):
    """Someone signed in to a different workspace."""
    from app.auth.passwords import hash_password
    from app.models import AgencyUser
    from app.workspaces.service import create_workspace

    workspace = create_workspace(database, "Other Agency", "other@agency.com")
    database.add(AgencyUser(workspace_id=workspace.id, email="other@agency.com", full_name="Other", password_hash=hash_password(PASSWORD)))
    database.commit()
    client = TestClient(anonymous_client.app, base_url="https://testserver")
    assert log_in(client, email="other@agency.com").status_code == 200
    return client


@pytest.fixture
def database():
    from app.core.database import get_engine

    with Session(get_engine()) as session:
        yield session


@pytest.fixture
def user(database):
    from app.auth.passwords import hash_password
    from app.models import AgencyUser
    from app.workspaces.service import create_workspace

    workspace = create_workspace(database, "Morgan Studio", "alex@agency.com")
    account = AgencyUser(workspace_id=workspace.id, email="alex@agency.com", full_name="Alex Morgan", password_hash=hash_password(PASSWORD))
    database.add(account)
    database.commit()
    return account


@pytest.fixture
def anonymous_client():
    from app.main import app

    return TestClient(app, base_url="https://testserver")


def log_in(client: TestClient, password: str = PASSWORD, email: str = "alex@agency.com"):
    response = client.post("/api/auth/login", json={"email": email, "password": password})
    if response.status_code == 200:
        client.headers["X-CSRF-Token"] = response.json()["csrfToken"]
    return response


@pytest.fixture
def client(anonymous_client, user):
    assert log_in(anonymous_client).status_code == 200
    return anonymous_client


@pytest.fixture
def public_dns(monkeypatch):
    """Tests never use the real network."""
    addresses = {"example.com": ["93.184.215.14"], "internal.example.com": ["10.0.0.5"], "mixed.example.com": ["93.184.215.14", "127.0.0.1"]}

    def resolve(hostname: str) -> list[str]:
        if hostname not in addresses:
            raise socket.gaierror
        return addresses[hostname]

    monkeypatch.setattr("app.core.url_validator.check_public_url.__defaults__", (5, resolve))
