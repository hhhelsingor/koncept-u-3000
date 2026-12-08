from contextlib import closing

from fastapi import APIRouter, HTTPException

from database import open_database
from settings import DEMO_USER_EMAIL

router = APIRouter()


@router.get("/api/me")
def get_current_user() -> dict[str, str | bool]:
    """Return the demo profile and whether it owns any EANs.

    Returns:
        The demo user's name, email, initial, mode, and EAN ownership flag.

    Raises:
        HTTPException: The configured demo user is missing from the database.
    """
    with closing(open_database()) as db:
        profile = db.execute(
            """
            SELECT owner.name, owner.email,
                   EXISTS (
                       SELECT 1
                       FROM eans
                       WHERE eans.owner_id = owner.id
                   ) AS has_eans
            FROM ean_owners AS owner
            WHERE owner.email = ? COLLATE NOCASE
            """,
            (DEMO_USER_EMAIL,),
        ).fetchone()

    if profile is None:
        raise HTTPException(404, "Demobrugeren er ikke oprettet.")

    name, email, has_eans = profile
    return {
        "name": name,
        "email": email,
        "initial": name.strip()[:1].upper(),
        "mode": "demo",
        "has_eans": bool(has_eans),
    }