from fastapi import APIRouter, Body, Depends, HTTPException, Query
from pydantic import BaseModel
from app.core.security import get_current_user
from app.schemas.practice_schema import PracticeGenerateRequest
from app.services.practice import practice_service

router = APIRouter(prefix="/api/practice", tags=["Practice"])


class SubmitAnswerItem(BaseModel):
    question_id: str
    answer: str | list[str] | None = None
    selected_answer: str | list[str] | None = None


class PracticeSubmitBody(BaseModel):
    answers: list[SubmitAnswerItem]


@router.post("/generate")
async def generate_practice(
    data: PracticeGenerateRequest,
    current_user: dict = Depends(get_current_user)
):
    try:
        session = await practice_service.generate_practice(
            clerk_user_id=current_user["user_id"],
            exam=data.exam,
            subject=data.subject,
            topic=data.topic or data.subject,
            count=min(data.question_count, 30),
            difficulty=data.difficulty.capitalize(),
            branch=data.branch,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Practice generation failed: {exc}") from exc

    return {
        "success": True,
        **session,
    }


@router.get("/history")
async def get_practice_history(
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    sessions = await practice_service.get_practice_history(
        clerk_user_id=current_user["user_id"],
        limit=limit,
    )
    return {
        "success": True,
        "total": len(sessions),
        "sessions": sessions,
    }


@router.get("/{session_id}")
async def get_practice_session(
    session_id: str,
    current_user: dict = Depends(get_current_user)
):
    try:
        session = await practice_service.get_practice_session(
            clerk_user_id=current_user["user_id"],
            session_id=session_id,
        )
    except ValueError as exc:
        detail = str(exc)
        status_code = 404 if "not found" in detail.lower() else 400
        raise HTTPException(status_code=status_code, detail=detail) from exc

    return {
        "success": True,
        "session": session,
    }


@router.post("/{session_id}/submit")
async def submit_practice(
    session_id: str,
    data: PracticeSubmitBody = Body(...),
    current_user: dict = Depends(get_current_user)
):
    submitted_answers = [
        {
            "question_id": item.question_id,
            "answer": item.answer if item.answer is not None else item.selected_answer,
        }
        for item in data.answers
    ]

    try:
        result = await practice_service.submit_practice(
            clerk_user_id=current_user["user_id"],
            session_id=session_id,
            submitted_answers=submitted_answers,
        )
    except ValueError as exc:
        detail = str(exc)
        status_code = 404 if "not found" in detail.lower() else 400
        raise HTTPException(status_code=status_code, detail=detail) from exc

    return {
        "success": True,
        **result,
    }
