from typing import Literal, Optional
from pydantic import BaseModel, Field


class AIRequest(BaseModel):
    exam: Literal["UPSC", "GATE"]
    branch: Optional[str] = None
    subject: str
    topic: str

    provider: Literal[
        "gemini",
        "openai"
    ] = "gemini"
    include_pyq: bool = True
    include_expected: bool = True
    difficulty: Literal[
        "EASY",
        "MEDIUM",
        "HARD"
    ] = "MEDIUM"

    expected_question_count: int = Field(
        default=5,
        ge=1,
        le=20
    )


class AIQuestionResult(BaseModel):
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

    exam_year: Optional[int] = None
    question_origin: Literal[
        "PYQ",
        "AI_EXPECTED"
    ]
    source_url: Optional[str] = None


class AISource(BaseModel):
    title: str
    url: str
    content: Optional[str] = None
    score: Optional[float] = None


class AIResponse(BaseModel):
    success: bool = True
    exam: str
    subject: str
    topic: str
    provider: str
    related_pyqs: list[AIQuestionResult] = Field(
        default_factory=list
    )

    expected_questions: list[AIQuestionResult] = Field(
        default_factory=list
    )

    sources: list[AISource] = Field(
        default_factory=list
    )

    summary: Optional[str] = None
    cached: bool = False
    message: str = "AI results generated successfully"