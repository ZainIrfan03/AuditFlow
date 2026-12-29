"""Start everything the backend needs for local development in one terminal.

    python -m scripts.dev

Runs the Redis stand-in, the migrations, the audit worker, and the API. PostgreSQL runs
on this computer too, unless DATABASE_URL in .env names an online database.
"""

import os
import subprocess
import sys
from contextlib import AbstractContextManager, nullcontext
from pathlib import Path

from sqlalchemy.engine import make_url

from app.core.config import get_settings
from scripts.dev_services import run_postgres, run_redis

BACKEND_FOLDER = Path(__file__).resolve().parent.parent
LOCAL_HOSTS = ("127.0.0.1", "localhost")


def open_database() -> AbstractContextManager[str]:
    database_url = get_settings().database_url
    host = make_url(database_url).host
    if host in LOCAL_HOSTS:
        print("Database: this computer", flush=True)
        return run_postgres("postgres", 55432, "auditflow")
    print(f"Database: online ({host})", flush=True)
    return nullcontext(database_url)


def main() -> None:
    with open_database() as database_url, run_redis(56379) as redis_url:
        environment = {**os.environ, "DATABASE_URL": database_url, "REDIS_URL": redis_url}
        subprocess.run([sys.executable, "-m", "alembic", "upgrade", "head"], cwd=BACKEND_FOLDER, env=environment, check=True)
        commands = (["app.worker"], ["uvicorn", "app.main:app", "--port", "8000", "--no-access-log"])
        processes = [subprocess.Popen([sys.executable, "-m", *command], cwd=BACKEND_FOLDER, env=environment) for command in commands]
        print("API: http://127.0.0.1:8000/api/docs\nPress Ctrl+C to stop.", flush=True)
        try:
            processes[1].wait()
        except KeyboardInterrupt:
            print("Stopping.")
        finally:
            for process in processes:
                process.terminate()
                process.wait()


if __name__ == "__main__":
    main()
