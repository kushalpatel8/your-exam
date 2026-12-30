from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import get_current_user
from app.schemas.ai_schema import AIRequest

router = APIRouter(prefix="/api/ai", tags=["AI"])

@router.post("/generate")
async def generate_questions(
    data: AIRequest,
    current_user: dict = Depends(get_current_user)
):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "AI generation service is not connected yet. "
            "Implement Gemini/OpenAI services first."
        )
    )

@router.post("/explain")
async def explain_topic(
    data: AIRequest,
    current_user: dict = Depends(get_current_user)
):
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail=(
            "AI explanation service is not connected yet."
        )
    )