"""Run PostgreSQL and a Redis-compatible server for local development only.

    python -m scripts.dev_services

PostgreSQL data stays in backend/.data. The Redis stand-in keeps data in memory, so
stopping it signs everyone out. Both accept connections from this computer only and
have no password: never use this script on a server.
"""

import subprocess
import threading
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

import pixeltable_pgserver
import psycopg
from psycopg import sql
from fakeredis import TcpFakeServer

DATA_FOLDER = Path(__file__).resolve().parent.parent / ".data"
POSTGRES_BIN = Path(pixeltable_pgserver.__file__).parent / "pginstall" / "bin"
HOST = "127.0.0.1"
DATABASE_USER = "auditflow"


def _run_postgres_tool(name: str, *arguments: str, can_fail: bool = False) -> None:
    result = subprocess.run(
        [str(POSTGRES_BIN / name), *arguments], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    if result.returncode and not can_fail:
        raise RuntimeError(f"{name} failed. See the log in {DATA_FOLDER}.")


@contextmanager
def run_postgres(data_name: str, port: int, database: str) -> Iterator[str]:
    data_folder = DATA_FOLDER / data_name
    if not (data_folder / "PG_VERSION").exists():
        DATA_FOLDER.mkdir(exist_ok=True)
        _run_postgres_tool("initdb", "-D", str(data_folder), "-U", DATABASE_USER, "-A", "trust", "-E", "UTF8", "--no-locale")
    # A closed terminal can leave the previous server running.
    _run_postgres_tool("pg_ctl", "stop", "-w", "-m", "fast", "-D", str(data_folder), can_fail=True)
    _run_postgres_tool(
        "pg_ctl", "start", "-w", "-D", str(data_folder), "-l", str(DATA_FOLDER / f"{data_name}.log"), "-o", f"-p {port} -h {HOST}",
    )
    try:
        with psycopg.connect(host=HOST, port=port, user=DATABASE_USER, dbname="postgres", autocommit=True) as connection:
            if not connection.execute("SELECT 1 FROM pg_database WHERE datname = %s", (database,)).fetchone():
                connection.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier(database)))
        yield f"postgresql+psycopg://{DATABASE_USER}@{HOST}:{port}/{database}"
    finally:
        _run_postgres_tool("pg_ctl", "stop", "-w", "-m", "fast", "-D", str(data_folder), can_fail=True)


@contextmanager
def run_redis(port: int) -> Iterator[str]:
    server = TcpFakeServer((HOST, port), server_type="redis")
    server.block_on_close = False  # open client connections must not delay shutdown
    server.daemon_threads = True
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        yield f"redis://{HOST}:{port}/0"
    finally:
        server.shutdown()
        server.server_close()


def main() -> None:
    with run_postgres("postgres", 55432, "auditflow") as database_url, run_redis(56379) as redis_url:
        print(f"PostgreSQL: {database_url}\nRedis:      {redis_url}\nPress Ctrl+C to stop.", flush=True)
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            print("Stopping.")


if __name__ == "__main__":
    main()
