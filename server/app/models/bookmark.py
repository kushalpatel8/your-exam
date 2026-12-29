from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field, ConfigDict

class BookMarkModel(BaseModel):
    clerk_user_id: str
    question_id: Optional[str] = None
    question_text: str
    exam: str
    subject: str
    topic: str
    question_orgin: str
    source_url: Optional[str] = None
    
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    model_config = ConfigDict(
        extra="ignore"
    )