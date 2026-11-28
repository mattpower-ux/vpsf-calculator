import sqlite3
from datetime import datetime, timezone
from pathlib import Path

import pytest

from app.costs.backup import backup_cost_database


def create_database(path: Path) -> None:
    with sqlite3.connect(path) as connection:
        connection.execute("create table estimates (id integer primary key, amount integer not null)")
        connection.execute("insert into estimates (amount) values (12500)")


def read_amount(path: Path) -> int:
    with sqlite3.connect(path) as connection:
        return connection.execute("select amount from estimates").fetchone()[0]


def test_backup_creates_readable_timestamped_copy_without_changing_source(tmp_path):
    database = tmp_path / "vpsf.db"
    destination = tmp_path / "backups"
    create_database(database)

    result = backup_cost_database(
        f"sqlite:///{database.as_posix()}",
        destination,
        now=datetime(2026, 11, 28, 14, 5, 6, tzinfo=timezone.utc),
    )

    assert result == destination / "vpsf-costs-20261128T140506Z.sqlite3"
    assert read_amount(result) == 12500
    assert read_amount(database) == 12500


def test_backup_never_overwrites_existing_file(tmp_path):
    database = tmp_path / "vpsf.db"
    destination = tmp_path / "backups"
    create_database(database)
    now = datetime(2026, 11, 28, 14, 5, 6, tzinfo=timezone.utc)

    first = backup_cost_database(f"sqlite:///{database.as_posix()}", destination, now=now)
    second = backup_cost_database(f"sqlite:///{database.as_posix()}", destination, now=now)

    assert first.name == "vpsf-costs-20261128T140506Z.sqlite3"
    assert second.name == "vpsf-costs-20261128T140506Z-2.sqlite3"
    assert first.read_bytes() == second.read_bytes()


def test_production_backup_must_stay_under_persistent_root(tmp_path, monkeypatch):
    persistent_root = tmp_path / "persistent"
    persistent_root.mkdir()
    database = persistent_root / "vpsf.db"
    create_database(database)
    monkeypatch.setenv("RENDER", "true")
    monkeypatch.setenv("COST_PERSISTENT_ROOT", str(persistent_root))

    with pytest.raises(ValueError, match="persistent root"):
        backup_cost_database(f"sqlite:///{database.as_posix()}", tmp_path / "outside")


def test_backup_rejects_non_sqlite_database_urls(tmp_path):
    with pytest.raises(ValueError, match="SQLite"):
        backup_cost_database("postgresql://example.invalid/vpsf", tmp_path / "backups")
