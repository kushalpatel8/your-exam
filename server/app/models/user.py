from datetime import datetime, timezone
from typing import Literal, Optional
from pydantic import BaseModel, Field, ConfigDict

class UserModel(BaseModel):
    clerk_user_id : str
    email: str
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    
    exam_preferances: list[
        Literal["UPSC", "GATE", "JEE", "NEET"]
    ] = Field(default_factory=list)
    
    gate_branch: Optional[str] = None
    
    created_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    updated_at: datetime = Field(
        default_factory=lambda: datetime.now(timezone.utc)
    )

    model_config = ConfigDict(
        extra="ignore"
    )