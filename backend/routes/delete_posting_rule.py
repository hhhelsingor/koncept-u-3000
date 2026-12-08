import sqlite3
from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database

router = APIRouter()


@router.delete("/api/eans/{ean}/posting-rules")
def delete_posting_rule(ean: str, rule_name: str) -> dict[str, str]:
    """Remove a posting rule from one EAN.

    Args:
        ean: The EAN that owns the rule.
        rule_name: The rule to remove.

    Returns:
        The EAN and name of the deleted rule.

    Raises:
        HTTPException: The rule does not exist or is still referenced.
    """
    with closing(open_database("rw")) as db, db:
        db.execute("PRAGMA foreign_keys = ON")
        try:
            result = db.execute(
                """
                DELETE FROM posting_rules
                WHERE ean = ? AND rule_name = ?
                """,
                (ean, rule_name),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                409, "Konteringsreglen er i brug og kan derfor ikke fjernes."
            ) from exc

        if result.rowcount == 0:
            raise HTTPException(404, "Konteringsreglen findes ikke på dette EAN.")

    return {"ean": ean, "rule_name": rule_name}