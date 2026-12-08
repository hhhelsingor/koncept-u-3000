import sqlite3
from contextlib import closing

from fastapi import APIRouter

from database import open_database

router = APIRouter()


@router.get("/api/creditors/pending")
def get_pending_creditors() -> list[dict[str, str]]:
    """List suppliers awaiting a decision.

    Returns:
        The EAN, key, and display name of each pending supplier.
    """
    with closing(open_database()) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            """
            SELECT ean, creditor_key, creditor_name
            FROM creditor_decisions
            WHERE status = 'pending'
            ORDER BY ean, creditor_key
            """
        )
        return [dict(row) for row in rows]