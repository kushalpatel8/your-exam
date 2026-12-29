
from datetime import datetime, timezone
from typing import Optional

from pydantic import BaseModel, Field, ConfigDict


class PracticeAnswer(BaseModel):
    question_id: Optional[str] = None
    question_text: str
    selected_answer: Optional[str] = None
    correct_answer: Optional[str] = None
    is_correct: bool = False
    time_taken: int = 0


class PracticeSessionModel(BaseModel):
    clerk_user_id: str
    exam: str
    branch: Optional[str] = None
    subject: str
    topic: Optional[str] = None
    total_questions: int
    attempted_questions: int = 0
    correct_answers: int = 0
    incorrect_answers: int = 0
    score: float = 0.0

    answers: list[PracticeAnswer] = Field(
        default_factory=list
    )

    started_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    completed_at: Optional[datetime] = None
    model_config = ConfigDict(
        extra="ignore"
    )
