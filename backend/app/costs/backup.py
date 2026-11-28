"""Consistent SQLite backups for the persisted VPSF cost catalog and audits."""

from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy.engine import make_url


def _sqlite_path(database_url: str) -> Path:
    url = make_url(database_url)
    if url.get_backend_name() != "sqlite" or not url.database or url.database == ":memory:":
        raise ValueError("cost database backup requires a file-backed SQLite database URL")
    return Path(url.database).expanduser().resolve()


def _validate_destination(destination_dir: Path) -> Path:
    destination = destination_dir.expanduser().resolve()
    if os.getenv("RENDER", "").lower() in {"1", "true", "yes"}:
        persistent_root = Path(os.getenv("COST_PERSISTENT_ROOT", "/var/data")).resolve()
        if destination != persistent_root and persistent_root not in destination.parents:
            raise ValueError(f"production backups must remain under persistent root {persistent_root}")
    destination.mkdir(parents=True, exist_ok=True)
    return destination


def _reserve_backup_path(destination: Path, timestamp: str) -> Path:
    sequence = 1
    while True:
        suffix = "" if sequence == 1 else f"-{sequence}"
        candidate = destination / f"vpsf-costs-{timestamp}{suffix}.sqlite3"
        try:
            candidate.open("xb").close()
            return candidate
        except FileExistsError:
            sequence += 1


def backup_cost_database(
    database_url: str,
    destination_dir: Path,
    now: datetime | None = None,
) -> Path:
    """Create a readable, transactionally consistent SQLite backup."""

    source_path = _sqlite_path(database_url)
    if not source_path.is_file():
        raise FileNotFoundError(source_path)
    destination = _validate_destination(destination_dir)
    instant = now or datetime.now(timezone.utc)
    if instant.tzinfo is None:
        instant = instant.replace(tzinfo=timezone.utc)
    timestamp = instant.astimezone(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    backup_path = _reserve_backup_path(destination, timestamp)

    try:
        with sqlite3.connect(source_path) as source, sqlite3.connect(backup_path) as target:
            source.backup(target)
    except Exception:
        backup_path.unlink(missing_ok=True)
        raise
    return backup_path
