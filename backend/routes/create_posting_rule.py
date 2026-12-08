import re
import sqlite3
from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database
from models.posting_rule_create import PostingRuleCreate

router = APIRouter()


@router.post("/api/eans/{ean}/posting-rules", status_code=201)
def create_posting_rule(
    ean: str, entry: PostingRuleCreate
) -> dict[str, str | None]:
    """Create a posting rule for the specified EAN.

    Args:
        ean: The EAN that owns the rule.
        entry: The rule name, accounting fields, and literal search terms.

    Returns:
        The saved rule, including the regex generated from the search terms.

    Raises:
        HTTPException: The rule name is empty, the EAN does not exist,
            or a rule with the same name already exists for the EAN.
    """
    rule_name = entry.rule_name.strip()
    if not rule_name:
        raise HTTPException(422, "Angiv et navn til konteringsreglen.")

    terms = [term.strip() for term in (entry.search_terms or []) if term.strip()]
    alternatives = "|".join(re.escape(term) for term in dict.fromkeys(terms))
    creditor_regex = f"(?i:{alternatives})" if alternatives else None
    artskonto = entry.artskonto.strip()
    psp_nummer = entry.psp_nummer.strip()

    with closing(open_database("rw")) as db, db:
        db.execute("PRAGMA foreign_keys = ON")
        try:
            result = db.execute(
                """
                INSERT INTO posting_rules (
                    ean, rule_name, creditor_regex, artskonto, psp_nummer
                )
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT (ean, rule_name) DO NOTHING
                """,
                (ean, rule_name, creditor_regex, artskonto, psp_nummer),
            )
        except sqlite3.IntegrityError as exc:
            raise HTTPException(404, "EAN-nummeret findes ikke.") from exc

        if result.rowcount == 0:
            raise HTTPException(409, "Regelnavnet findes allerede på dette EAN.")

    return {
        "ean": ean,
        "rule_name": rule_name,
        "creditor_regex": creditor_regex,
        "artskonto": artskonto,
        "psp_nummer": psp_nummer,
    }