from typing import Literal, Optional
from pydantic import BaseModel, Field, HttpUrl


class QuestionSourceSchema(BaseModel):
    title: Optional[str] = None
    url: HttpUrl
    domain: Optional[str] = None


class QuestionCreate(BaseModel):
    exam: Literal["UPSC", "GATE", "JEE", "NEET"]
    branch: Optional[str] = None
    subject: str
    topic: str
    question_text: str = Field(
        min_length=5
    )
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
    source: Optional[QuestionSourceSchema] = None

    @classmethod
    def validate_pyq(cls, values):
        return values


class QuestionResponse(BaseModel):
    id: Optional[str] = None
    exam: str
    branch: Optional[str] = None
    subject: str
    topic: str
    question_text: str
    question_type: str
    options: list[str] = Field(
        default_factory=list
    )

    correct_answer: Optional[str] = None
    explanation: Optional[str] = None
    difficulty: str
    question_origin: str
    exam_year: Optional[int] = None
    source: Optional[QuestionSourceSchema] = None


class QuestionListResponse(BaseModel):
    success: bool = True
    total_questions: int
    questions: list[QuestionResponse] = Field(
        default_factory=list
    )
