
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator


class SearchRequest(BaseModel):
    exam: Literal["UPSC", "GATE", "JEE", "NEET"]
    branch: Optional[str] = None
    subject: Optional[str] = None
    topic: str = Field(
        min_length=2,
        max_length=200
    )

    search_type: Literal[
        "TOPIC",
        "PYQ",
        "CONCEPT",
        "SUBJECT"
    ] = "TOPIC"

    @field_validator("branch")
    @classmethod
    def validate_branch(cls, value):
        allowed = {
            "CSE", "ECE", "ME", "CE",
            "EE", "IN", "CH", "BT",
            "MT", "XE", "XL", "AR", "AG"
        }

        if value is not None and value.upper() not in allowed:
            raise ValueError("Invalid GATE branch")

        return value.upper() if value else value

    @field_validator("topic")
    @classmethod
    def clean_topic(cls, value):
        return value.strip()


class SearchResponse(BaseModel):
    success: bool = True
    exam: str
    subject: Optional[str] = None
    topic: str
    total_results: int = 0
    message: str

    results: list[dict] = Field(
        default_factory=list
    )