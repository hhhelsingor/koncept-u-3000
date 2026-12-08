import os
import sqlite3
from pathlib import Path


def open_database(mode: str = "ro") -> sqlite3.Connection:
    """Open the configured SQLite database.

    Args:
        mode: SQLite access mode, either read-only or read-write.

    Returns:
        An open connection to the existing database.
    """
    uri = Path(os.environ["DATABASE_PATH"]).as_uri()
    return sqlite3.connect(f"{uri}?mode={mode}", uri=True)