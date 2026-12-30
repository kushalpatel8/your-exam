from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field, ConfigDict, field_validator
from typing import Any

from app.core.security import get_current_user
from app.services.practice import practice_service
from app.schemas.practice_schema import (
    PracticeGenerateRequest,
    PracticeSubmitRequest,
)

router = APIRouter(
    prefix="/api/practice",
    tags=["Practice"],
)


# ============================================================
# REQUEST SCHEMAS
# ============================================================

class PracticeGenerateRequest(BaseModel):
    exam: str
    branch: str | None = None
    subject: str
    topic: str
    count: int = Field(default=10, ge=1, le=30)
    difficulty: str = "Medium"
    provider: str | None = None

    @field_validator("exam")
    @classmethod
    def validate_exam(cls, value):
        value = value.upper().strip()

        if value not in {"UPSC", "GATE"}:
            raise ValueError("Exam must be UPSC or GATE.")

        return value

    @field_validator("branch")
    @classmethod
    def validate_branch(cls, value):
        if value is None:
            return None

        value = value.upper().strip()

        allowed_branches = {
            "CSE", "ECE", "ME", "CE", "EE",
            "IN", "CH", "BT", "MT", "XE",
            "XL", "AR", "AG",
        }

        if value not in allowed_branches:
            raise ValueError("Invalid GATE branch.")

        return value

    @field_validator("difficulty")
    @classmethod
    def validate_difficulty(cls, value):
        value = value.capitalize().strip()

        if value not in {"Easy", "Medium", "Hard"}:
            raise ValueError("Difficulty must be Easy, Medium, or Hard.")

        return value

    @field_validator("subject", "topic")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty.")

        return value

    @field_validator("provider")
    @classmethod
    def validate_provider(cls, value):
        if value is None:
            return None

        value = value.lower().strip()

        if value not in {"gemini", "openai"}:
            raise ValueError("Provider must be gemini or openai.")

        return value


class PracticeAnswerSubmission(BaseModel):
    question_id: str
    answer: Any = None


class PracticeSubmitRequest(BaseModel):
    answers: list[PracticeAnswerSubmission] = Field(
        default_factory=list
    )


# ============================================================
# GENERATE PRACTICE TEST
# ============================================================

@router.post(
    "/generate",
    status_code=status.HTTP_201_CREATED,
)
async def generate_practice(
    request: PracticeGenerateRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Generate a new AI-powered practice test.
    """

    try:
        if request.exam == "GATE" and not request.branch:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="GATE branch is required.",
            )

        if request.exam == "UPSC" and request.branch:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Branch is not applicable for UPSC.",
            )

        result = await practice_service.generate_practice(
            clerk_user_id=current_user["user_id"],
            exam=request.exam,
            branch=request.branch,
            subject=request.subject,
            topic=request.topic,
            count=request.count,
            difficulty=request.difficulty,
            provider=request.provider,
        )

        return {
            "success": True,
            "message": "Practice test generated successfully.",
            "data": result,
        }

    except HTTPException:
        raise

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to generate practice test.",
        )


# ============================================================
# SUBMIT PRACTICE TEST
# ============================================================

@router.post("/{session_id}/submit")
async def submit_practice(
    session_id: str,
    request: PracticeSubmitRequest,
    current_user: dict = Depends(get_current_user),
):
    """
    Submit answers and calculate practice test results.
    """

    try:
        result = await practice_service.submit_practice(
            clerk_user_id=current_user["user_id"],
            session_id=session_id,
            submitted_answers=[
                answer.model_dump()
                for answer in request.answers
            ],
        )

        return {
            "success": True,
            "message": "Practice test submitted successfully.",
            "data": result,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit practice test.",
        )


# ============================================================
# GET PRACTICE HISTORY
# ============================================================

@router.get("/history")
async def get_practice_history(
    limit: int = Query(default=20, ge=1, le=100),
    current_user: dict = Depends(get_current_user),
):
    """
    Get logged-in user's practice test history.
    """

    try:
        history = await practice_service.get_practice_history(
            clerk_user_id=current_user["user_id"],
            limit=limit,
        )

        return {
            "success": True,
            "total": len(history),
            "data": history,
        }

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch practice history.",
        )


# ============================================================
# GET INDIVIDUAL PRACTICE SESSION
# ============================================================

@router.get("/{session_id}")
async def get_practice_session(
    session_id: str,
    current_user: dict = Depends(get_current_user),
):
    """
    Get a particular practice session.

    In-progress sessions return questions without answers.
    Completed sessions return evaluation results.
    """

    try:
        result = await practice_service.get_practice_session(
            clerk_user_id=current_user["user_id"],
            session_id=session_id,
        )

        return {
            "success": True,
            "data": result,
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch practice session.",
        )
