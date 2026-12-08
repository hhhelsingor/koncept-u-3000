from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database
from models.ean_create import EanCreate
from settings import DEMO_USER_EMAIL

router = APIRouter()


@router.post("/api/eans", status_code=201)
def create_ean(entry: EanCreate) -> dict[str, str | int]:
    """Create a draft EAN owned by the demo user.

    Args:
        entry: The 13-digit EAN to create.

    Returns:
        The new EAN, its draft status, and the assigned owner ID.

    Raises:
        HTTPException: The EAN is invalid, the demo owner is missing,
            or the EAN already exists.
    """
    ean = entry.ean.strip()
    if len(ean) != 13 or not ean.isascii() or not ean.isdecimal():
        raise HTTPException(422, "EAN-nummeret skal bestå af 13 cifre.")

    with closing(open_database("rw")) as db, db:
        db.execute("PRAGMA foreign_keys = ON")
        db.execute("BEGIN IMMEDIATE")

        owner = db.execute(
            """
            SELECT id
            FROM ean_owners
            WHERE email = ? COLLATE NOCASE
            """,
            (DEMO_USER_EMAIL,),
        ).fetchone()

        if owner is None:
            raise HTTPException(404, "Demobrugeren er ikke oprettet.")

        owner_id = owner[0]
        result = db.execute(
            """
            INSERT INTO eans (ean, owner_id, status)
            VALUES (?, ?, 'draft')
            ON CONFLICT (ean) DO NOTHING
            """,
            (ean, owner_id),
        )

        if result.rowcount == 0:
            raise HTTPException(409, "EAN-nummeret er allerede oprettet.")

    return {"ean": ean, "status": "draft", "owner_id": owner_id}