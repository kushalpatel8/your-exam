from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field, ConfigDict


class QuestionSource(BaseModel):
    title: Optional[str] = None
    url: str
    domain: Optional[str] = None
    model_config = ConfigDict(
        extra="ignore"
    )


class QuestionModel(BaseModel):
    clerk_user_id: Optional[str] = None
    exam: Literal["UPSC", "GATE", "JEE", "NEET"]
    branch: Optional[str] = None
    subject: str
    topic: str
    question_text: str
    question_type: Literal[
        "MCQ",
        "MSQ",
        "NAT",
        "DESCRIPTIVE"
    ]

    options: list[str] = Field(
        default_factory=list
    )

    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    difficulty: Literal[
        "EASY",
        "MEDIUM",
        "HARD"
    ] = "MEDIUM"

    question_origin: Literal[
        "PYQ",
        "AI_EXPECTED"
    ]

    exam_year: Optional[int] = None
    source: Optional[QuestionSource] = None
    llm_provider: Optional[
        Literal["groq", "openai"]
    ] = None

    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    model_config = ConfigDict(
        extra="ignore"
    )