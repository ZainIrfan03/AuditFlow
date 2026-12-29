"""Start everything the backend needs for local development in one terminal.

    python -m scripts.dev

Runs PostgreSQL, the Redis stand-in, the migrations, the audit worker, and the API.
"""

import os
import subprocess
import sys
from pathlib import Path

from scripts.dev_services import run_postgres, run_redis

BACKEND_FOLDER = Path(__file__).resolve().parent.parent


def main() -> None:
    with run_postgres("postgres", 55432, "auditflow") as database_url, run_redis(56379) as redis_url:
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
