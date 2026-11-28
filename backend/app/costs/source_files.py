"""Safe persistent storage for reviewed cost-source documents."""

from __future__ import annotations

import hashlib
import os
import tempfile
from pathlib import Path

from pydantic import BaseModel, ConfigDict


MAX_SOURCE_BYTES = 10_000_000
ALLOWED_MIME_TYPES = {
    "application/pdf": ".pdf",
    "text/csv": ".csv",
    "application/json": ".json",
}


class StoredCostSourceFile(BaseModel):
    model_config = ConfigDict(extra="forbid")
    filename: str
    contentType: str
    byteSize: int
    checksum: str
    relativePath: str


def store_source_file(filename: str, content_type: str, payload: bytes, persistent_root: str | Path) -> StoredCostSourceFile:
    if not filename or Path(filename).name != filename or "/" in filename or "\\" in filename:
        raise ValueError("source filename must not contain a path")
    if content_type not in ALLOWED_MIME_TYPES:
        raise ValueError("unsupported cost-source content type")
    if not payload or len(payload) > MAX_SOURCE_BYTES:
        raise ValueError("cost-source document is empty or too large")
    checksum = hashlib.sha256(payload).hexdigest()
    relative = Path("cost-estimator") / "sources" / f"{checksum}{ALLOWED_MIME_TYPES[content_type]}"
    root = Path(persistent_root).resolve()
    target = (root / relative).resolve()
    if root not in target.parents:
        raise ValueError("invalid persistent source path")
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.exists():
        handle, temporary_name = tempfile.mkstemp(prefix=".cost-source-", dir=target.parent)
        try:
            with os.fdopen(handle, "wb") as temporary:
                temporary.write(payload)
                temporary.flush()
                os.fsync(temporary.fileno())
            try:
                os.link(temporary_name, target)
            except FileExistsError:
                pass
            except (FileNotFoundError, PermissionError):
                # Some Windows sandbox providers virtualize temporary paths in
                # a way that prevents same-directory link/replace operations.
                # Production Render disks use the atomic-link path above.
                try:
                    descriptor = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL)
                except FileExistsError:
                    pass
                else:
                    with os.fdopen(descriptor, "wb") as published:
                        published.write(payload)
                        published.flush()
                        os.fsync(published.fileno())
        finally:
            Path(temporary_name).unlink(missing_ok=True)
    return StoredCostSourceFile(
        filename=filename,
        contentType=content_type,
        byteSize=len(payload),
        checksum=checksum,
        relativePath=relative.as_posix(),
    )
