import sqlite3
from contextlib import closing

from fastapi import APIRouter

from database import open_database

router = APIRouter()


@router.get("/api/ean-owners")
def list_ean_owners() -> list[dict[str, int | str]]:
    """List existing owners for the EAN creation form.

    Returns:
        Each owner's numeric ID and display name, sorted by name.
    """
    with closing(open_database()) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            """
            SELECT id, name
            FROM ean_owners
            ORDER BY name COLLATE NOCASE, id
            """
        )
        return [dict(row) for row in rows]