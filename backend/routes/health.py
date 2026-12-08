from fastapi import APIRouter

router = APIRouter()


@router.get("/api/health")
def health() -> dict[str, str]:
    """Report that the API is running.

    Returns:
        The API status.
    """
    return {"status": "ok"}