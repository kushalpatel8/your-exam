from datetime import datetime
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict

class UserCreate(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    exam_preference: list[
        Literal["UPSC", "GATE", "JEE", "NEET"]
    ] = Field(default_factory=list)
    gate_branch:Optional[str] = None
    
class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    exam_preference: list[
        Literal["UPSC", "GATE", "JEE", "NEET"]
    ] = None
    gate_branch: Optional[str] = None
    
class UserResponse(BaseModel):
    clerk_user_id: str
    email: EmailStr
    full_name: Optional[str] = None
    profile_image: Optional[str] = None
    exam_preference: list[
        Literal["UPSC", "GATE", "JEE", "NEET"]
    ] = Field(default_factory=list)
    gate_branch: Optional[str] = None
    
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
    
    