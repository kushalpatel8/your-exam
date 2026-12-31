
from datetime import datetime
from typing import Any, Literal

from pydantic import BaseModel, Field, ConfigDict, field_validator, model_validator


# ============================================================
# COMMON TYPES
# ============================================================

ExamType = Literal["UPSC", "GATE", "JEE", "NEET"]

DifficultyType = Literal["Easy", "Medium", "Hard"]

QuestionType = Literal["MCQ", "MSQ", "NAT"]

AIProvider = Literal["groq", "openai"]


# ============================================================
# PRACTICE GENERATION REQUEST
# ============================================================

class PracticeGenerateRequest(BaseModel):
    exam: ExamType
    branch: str | None = None
    subject: str = Field(min_length=1, max_length=100)
    topic: str = Field(min_length=1, max_length=200)

    count: int = Field(default=10, ge=1, le=30)

    difficulty: DifficultyType = "Medium"

    provider: AIProvider | None = None

    @field_validator("subject", "topic")
    @classmethod
    def clean_text(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("This field cannot be empty.")

        return value

    @field_validator("branch")
    @classmethod
    def clean_branch(cls, value: str | None) -> str | None:
        if value is None:
            return None

        return value.strip().upper()

    @model_validator(mode="after")
    def validate_exam_branch(self):
        allowed_branches = {
            "CSE", "ECE", "ME", "CE", "EE",
            "IN", "CH", "BT", "MT", "XE",
            "XL", "AR", "AG",
        }

        if self.exam == "GATE":
            if not self.branch:
                raise ValueError("GATE branch is required.")

            if self.branch not in allowed_branches:
                raise ValueError("Invalid GATE branch.")

        if self.exam != "GATE" and self.branch:
            raise ValueError(f"Branch is not applicable for {self.exam}.")

        return self


# ============================================================
# PRACTICE QUESTION OPTION
# ============================================================

class PracticeOption(BaseModel):
    id: str
    text: str


# ============================================================
# PRACTICE QUESTION RESPONSE
# ============================================================

class PracticeQuestionResponse(BaseModel):
    question_id: str
    question_text: str
    question_type: QuestionType

    options: list[PracticeOption] = Field(default_factory=list)

    difficulty: DifficultyType

    marks: float = Field(gt=0)
    negative_marks: float = Field(default=0, ge=0)


# ============================================================
# PRACTICE ANSWER SUBMISSION
# ============================================================

class PracticeAnswerSubmission(BaseModel):
    question_id: str = Field(min_length=1)

    # MCQ: "A"
    # MSQ: ["A", "C"]
    # NAT: 25.5
    answer: Any = None


class PracticeSubmitRequest(BaseModel):
    answers: list[PracticeAnswerSubmission] = Field(
        default_factory=list
    )


# ============================================================
# PRACTICE GENERATION RESPONSE
# ============================================================

class PracticeGenerateResponse(BaseModel):
    session_id: str

    exam: ExamType
    branch: str | None = None

    subject: str
    topic: str
    difficulty: DifficultyType

    total_questions: int
    total_marks: float

    status: Literal["in_progress"]

    started_at: datetime

    questions: list[PracticeQuestionResponse]


# ============================================================
# PRACTICE ANSWER RESULT
# ============================================================

class PracticeAnswerResponse(BaseModel):
    question_id: str

    submitted_answer: Any = None
    correct_answer: Any = None

    explanation: str | None = None

    is_correct: bool

    marks_obtained: float

    status: Literal[
        "correct",
        "incorrect",
        "unanswered",
    ]


# ============================================================
# PRACTICE RESULT RESPONSE
# ============================================================

class PracticeResultResponse(BaseModel):
    session_id: str

    exam: ExamType
    subject: str
    topic: str

    status: Literal["completed"]

    score: float
    total_marks: float

    correct_count: int
    attempted_count: int
    unanswered_count: int

    accuracy: float = Field(ge=0, le=100)

    duration_seconds: int = Field(ge=0)

    results: list[PracticeAnswerResponse]


# ============================================================
# PRACTICE HISTORY RESPONSE
# ============================================================

class PracticeHistoryItem(BaseModel):
    session_id: str

    exam: ExamType
    branch: str | None = None

    subject: str
    topic: str

    difficulty: DifficultyType

    total_questions: int
    total_marks: float

    score: float | None = None
    accuracy: float | None = None

    status: Literal["in_progress", "completed"]

    started_at: datetime
    completed_at: datetime | None = None

    duration_seconds: int | None = None


class PracticeHistoryResponse(BaseModel):
    success: bool = True
    total: int
    data: list[PracticeHistoryItem]


# ============================================================
# PRACTICE SESSION RESPONSE
# ============================================================

class PracticeSessionResponse(BaseModel):
    session_id: str

    exam: ExamType
    branch: str | None = None

    subject: str
    topic: str

    status: Literal["in_progress", "completed"]

    total_questions: int
    total_marks: float

    started_at: datetime

    # Available only after completion.
    score: float | None = None
    accuracy: float | None = None

    results: list[PracticeAnswerResponse] | None = None

    completed_at: datetime | None = None
    duration_seconds: int | None = None

    # Available while the test is in progress.
    questions: list[PracticeQuestionResponse] | None = None


# ============================================================
# GENERIC API RESPONSE
# ============================================================

class PracticeAPIResponse(BaseModel):
    success: bool = True
    message: str | None = None
    data: Any = None
