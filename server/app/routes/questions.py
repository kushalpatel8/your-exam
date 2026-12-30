from fastapi import APIRouter, Depends, Query
from app.core.security import get_current_user
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/questions", tags=["Questions"])

@router.get("/")
async def get_questions(
    exam: str = Query(..., pattern="^(UPSC|GATE)$"),
    subject: str | None = None,
    topic: str | None = None,
    origin: str | None = Query(
        None,
        pattern="^(PYQ|AI_EXPECTED)$"
    ),
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    filters = {
        "exam": exam
    }
    if subject:
        filters["subject"] = subject
    if topic:
        filters["topic"] = topic
    if origin:
        filters["question_origin"] = origin

    # Questions are temporary cached results, not a permanent PYQ bank.
    cursor = (
        db.ai_cache.find(
            filters,
            {"_id": 0}
        )
        .sort("created_at", -1)
        .limit(limit)
    )
    results = await cursor.to_list(length=limit)
    return {
        "success": True,
        "total_questions": len(results),
        "questions": results,
        "message": "Retrieved cached question results"
    }