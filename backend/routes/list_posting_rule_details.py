import sqlite3
from contextlib import closing

from fastapi import APIRouter

from database import open_database

router = APIRouter()


@router.get("/api/eans/{ean}/posting-rule-details")
def list_posting_rule_details(ean: str) -> list[dict[str, str | None]]:
    """List the posting rules and accounting details for one EAN.

    Args:
        ean: The EAN whose rules to list.

    Returns:
        The rule names, accounting fields, and stored search patterns.
    """
    with closing(open_database()) as db:
        db.row_factory = sqlite3.Row
        rows = db.execute(
            """
            SELECT rule_name, artskonto, psp_nummer, creditor_regex
            FROM posting_rules
            WHERE ean = ?
            ORDER BY rule_name COLLATE NOCASE, rule_name
            """,
            (ean,),
        )
        return [dict(row) for row in rows]