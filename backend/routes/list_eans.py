import sqlite3
from contextlib import closing

from fastapi import APIRouter

from database import open_database

router = APIRouter()


@router.get("/api/eans")
def list_eans() -> list[dict[str, str | None]]:
    """List EANs for the administration screen.

    Returns:
        Each EAN's number, lifecycle status, and owner name if assigned.
    """
    with closing(open_database()) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            """
            SELECT e.ean, e.status, o.name AS owner_name
            FROM eans AS e
            LEFT JOIN ean_owners AS o ON o.id = e.owner_id
            ORDER BY e.ean
            """
        )
        return [dict(row) for row in rows]