from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query, status
from bson import ObjectId
from bson.errors import InvalidId
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.practice_schema import PracticeGenerateRequest

router = APIRouter(prefix="/api/practice", tags=["Practice"])

@router.post("/generate")
async def generate_practice(
    data: PracticeGenerateRequest,
    current_user: dict = Depends(get_current_user)
):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "Practice generation service is not connected yet. "
            "Implement the AI question generation service first."
        )
    )

@router.get("/history")
async def get_practice_history(
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    cursor = (
        db.practice_sessions.find(
            {
                "clerk_user_id": current_user["user_id"]
            },
            {"answers.correct_answer": 0}
        )
        .sort("started_at", -1)
        .limit(limit)
    )
    sessions = await cursor.to_list(length=limit)
    for session in sessions:
        session["_id"] = str(session["_id"])
    return {
        "success": True,
        "total": len(sessions),
        "sessions": sessions
    }

@router.get("/{session_id}")
async def get_practice_session(
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    try:
        object_id = ObjectId(session_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid session ID"
        )
    session = await db.practice_sessions.find_one({
        "_id": object_id,
        "clerk_user_id": current_user["user_id"]
    })
    if not session:
        raise HTTPException(
            status_code=404,
            detail="Practice session not found"
        )

    # Never expose correct answers before submission.
    if not session.get("completed_at"):
        for answer in session.get("answers", []):
            answer.pop("correct_answer", None)
            answer.pop("is_correct", None)
            answer.pop("explanation", None)
    session["_id"] = str(session["_id"])

    return {
        "success": True,
        "session": session
    }

@router.post("/{session_id}/submit")
async def submit_practice(
    session_id: str,
    data: dict,
    current_user: dict = Depends(get_current_user)
):
    """
    Placeholder until the dedicated answer-submission
    schema and practice service are connected.
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "Practice submission service is not connected yet. "
            "It will be implemented with answer evaluation."
        )
    )