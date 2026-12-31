from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field, ConfigDict

class SearchHistoryModel(BaseModel):
    clerk_user_id: str
    exam: Literal["UPSC", "GATE", "JEE", "NEET"]
    branch: Optional[str] = None
    subject: Optional[str] = None
    topic: str
    
    search_type: Literal[
        "TOPIC",
        "PYQ",
        "CONCEPT",
        "SUBJECT",
    ] = "TOPIC"
    
    llm_provider: Literal["groq", "openai"] = "groq"
    
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )
    
    model_config = ConfigDict(
        extra="ignore"
    )