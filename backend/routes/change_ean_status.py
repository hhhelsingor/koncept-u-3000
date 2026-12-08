from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database

router = APIRouter()


@router.post("/api/eans/{ean}/status/{action}")
def change_ean_status(ean: str, action: str) -> dict[str, str]:
    """Apply a lifecycle action to one EAN.

    Args:
        ean: The EAN to update.
        action: One of activate, deactivate, or reactivate.

    Returns:
        The EAN and its saved status.

    Raises:
        HTTPException: The action is invalid, the EAN does not exist,
            or its current status does not allow the action.
    """
    transitions = {
        "activate": ("draft", "active"),
        "deactivate": ("active", "inactive"),
        "reactivate": ("inactive", "active"),
    }
    if action not in transitions:
        raise HTTPException(422, "Ukendt handling.")

    expected_status, new_status = transitions[action]

    with closing(open_database("rw")) as db, db:
        result = db.execute(
            """
            UPDATE eans
            SET status = ?
            WHERE ean = ? AND status = ?
            """,
            (new_status, ean, expected_status),
        )

        if result.rowcount == 0:
            row = db.execute(
                "SELECT status FROM eans WHERE ean = ?",
                (ean,),
            ).fetchone()
            if row is None:
                raise HTTPException(404, "EAN-nummeret findes ikke.")
            raise HTTPException(
                409, "Handlingen passer ikke til EAN-nummerets aktuelle status."
            )

    return {"ean": ean, "status": new_status}