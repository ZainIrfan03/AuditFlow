"""Account tool for administrators (FR-43). create-user also creates a new workspace.

    python -m app.cli create-user --email alex@agency.com --name "Alex Morgan" --workspace "Morgan Studio"
    python -m app.cli reset-password --email alex@agency.com
    python -m app.cli disable-user --email alex@agency.com
    python -m app.cli enable-user --email alex@agency.com
"""

import argparse
import getpass
import sys

from email_validator import EmailNotValidError, validate_email
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth.passwords import hash_password, validate_new_password
from app.auth.sessions import end_user_sessions
from app.core.database import get_engine
from app.core.redis_client import get_redis
from app.models import AgencyUser
from app.workspaces.service import create_workspace


def ask_new_password() -> str:
    # Never a command argument: those are saved in the shell history.
    password = validate_new_password(getpass.getpass("New password: "))
    if getpass.getpass("Confirm password: ") != password:
        raise ValueError("The passwords do not match.")
    return password


def run(command: str, email: str, name: str | None = None, workspace_name: str | None = None) -> str:
    email = validate_email(email.strip(), check_deliverability=False).normalized.lower()
    with Session(get_engine()) as database:
        user = database.scalar(select(AgencyUser).where(AgencyUser.email == email))
        if command == "create-user":
            if user:
                raise ValueError("An account with this email already exists.")
            full_name, workspace_name = (name or "").strip(), (workspace_name or "").strip()
            if not 1 <= len(full_name) <= 100 or not 1 <= len(workspace_name) <= 100:
                raise ValueError("Enter a name and workspace of up to 100 characters.")
            password_hash = hash_password(ask_new_password())
            workspace = create_workspace(database, workspace_name, email)
            database.add(AgencyUser(workspace_id=workspace.id, email=email, full_name=full_name, password_hash=password_hash))
            database.commit()
            return f"Created {email}."

        if not user:
            raise ValueError("No account uses this email.")
        if command == "reset-password":
            user.password_hash = hash_password(ask_new_password())
        else:
            user.is_active = command == "enable-user"
        database.commit()
        if command != "enable-user":
            end_user_sessions(get_redis(), user.id)
        return f"Done: {command} for {email}."


def main() -> None:
    parser = argparse.ArgumentParser(description="Manage AuditFlow agency accounts.")
    commands = parser.add_subparsers(dest="command", required=True)
    for command in ("create-user", "reset-password", "disable-user", "enable-user"):
        subparser = commands.add_parser(command)
        subparser.add_argument("--email", required=True)
        if command == "create-user":
            subparser.add_argument("--name", required=True)
            subparser.add_argument("--workspace", required=True)
    arguments = parser.parse_args()
    try:
        print(run(arguments.command, arguments.email, getattr(arguments, "name", None), getattr(arguments, "workspace", None)))
    except (ValueError, EmailNotValidError) as error:
        sys.exit(f"Error: {error}")


if __name__ == "__main__":
    main()
