
from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, Field


class PracticeGenerateRequest(BaseModel):
    exam: Literal["UPSC", "GATE"]
    branch: Optional[str] = None
    subject: str
    topic: Optional[str] = None
    difficulty: Literal[
        "EASY",
        "MEDIUM",
        "HARD"
    ] = "MEDIUM"

    question_count: int = Field(
        default=10,
        ge=1,
        le=50
    )

    question_type: Optional[
        Literal[
            "MCQ",
            "MSQ",
            "NAT",
            "DESCRIPTIVE"
        ]
    ] = None


class PracticeAnswerSubmission(BaseModel):
    question_id: str
    selected_answer: Optional[str] = None
    time_taken: int = Field(
        default=0,
        ge=0
    )


class PracticeSubmitRequest(BaseModel):
    session_id: str
    answers: list[PracticeAnswerSubmission]


class PracticeAnswerResponse(BaseModel):
    question_id: str
    selected_answer: Optional[str] = None
    correct_answer: Optional[str] = None
    is_correct: bool
    explanation: Optional[str] = None


class PracticeResultResponse(BaseModel):
    success: bool = True
    session_id: str
    total_questions: int
    attempted_questions: int
    correct_answers: int
    incorrect_answers: int
    unanswered_questions: int
    score: float
    accuracy: float

    answers: list[PracticeAnswerResponse] = Field(
        default_factory=list
    )

    completed_at: datetime