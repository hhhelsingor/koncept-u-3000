import sqlite3
from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database
from models.creditor_decision import CreditorDecision

router = APIRouter()


@router.put("/api/creditors/decision")
def confirm_creditor_decision(decision: CreditorDecision) -> dict[str, str]:
    """Save a pending supplier decision for the receiving EAN.

    Args:
        decision: The EAN, supplier key, and selected rule. Null means ignore.

    Returns:
        The saved decision status.

    Raises:
        HTTPException: The rule is invalid for this EAN, the supplier is missing,
            or a different decision has already been saved.
    """
    status = "ignored" if decision.rule_name is None else "mapped"
    key = (decision.ean, decision.creditor_key)

    with closing(open_database("rw")) as db, db:
        db.execute("PRAGMA foreign_keys = ON")

        try:
            result = db.execute(
                """
                UPDATE creditor_decisions
                SET status = ?, rule_name = ?
                WHERE ean = ? AND creditor_key = ? AND status = 'pending'
                """,
                (status, decision.rule_name, *key),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(
                status_code=422,
                detail="Konteringsreglen er ikke gyldig for dette EAN.",
            ) from exc

        if result.rowcount == 0:
            saved = db.execute(
                """
                SELECT status, rule_name
                FROM creditor_decisions
                WHERE ean = ? AND creditor_key = ?
                """,
                key,
            ).fetchone()

            if saved is None:
                raise HTTPException(404, "Leverandøren findes ikke på dette EAN.")
            if saved != (status, decision.rule_name):
                raise HTTPException(409, "Der er allerede gemt en anden beslutning.")

    return {"status": status}