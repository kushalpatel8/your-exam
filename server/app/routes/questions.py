from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from app.core.security import get_current_user
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/questions", tags=["Questions"])


@router.get("/")
async def get_questions(
    exam: str = Query(..., pattern="^(UPSC|GATE|JEE|NEET)$"),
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
    filters: dict = {
        "metadata.exam": exam,
        "expires_at": {"$gt": datetime.now(timezone.utc)},
    }
    if subject:
        filters["metadata.subject"] = subject.strip()
    if topic:
        filters["metadata.topic"] = topic.strip()

    cursor = (
        db.ai_cache.find(filters, {"_id": 0, "data": 1, "metadata": 1})
        .sort("created_at", -1)
        .limit(limit)
    )
    docs = await cursor.to_list(length=limit)

    questions: list[dict] = []
    for doc in docs:
        data_block = doc.get("data") or {}
        for q in data_block.get("questions", []):
            if not isinstance(q, dict):
                continue
            q_origin = q.get("question_origin", "PYQ")
            if origin and q_origin != origin:
                continue
            questions.append(q)
            if len(questions) >= limit:
                break
        if len(questions) >= limit:
            break

    return {
        "success": True,
        "total_questions": len(questions),
        "questions": questions,
        "message": "Retrieved cached question results"
    }
