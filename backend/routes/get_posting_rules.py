from contextlib import closing

from fastapi import APIRouter

from database import open_database

router = APIRouter()


@router.get("/api/eans/{ean}/posting-rules")
def get_posting_rules(ean: str) -> list[str]:
    """List the posting rules for a receiving EAN.

    Args:
        ean: The EAN on the supplier decision.

    Returns:
        The rule names in alphabetical order.
    """
    with closing(open_database()) as db:
        rows = db.execute(
            "SELECT rule_name FROM posting_rules WHERE ean = ? ORDER BY rule_name",
            (ean,),
        )
        return [rule_name for (rule_name,) in rows]