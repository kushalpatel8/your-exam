from datetime import datetime, timezone
from fastapi import APIRouter, Depends, Query
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.search_schema import SearchRequest

router = APIRouter(prefix="/api/search", tags=["Search"])

@router.post("/")
async def search_topic(
    data: SearchRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    search_document = {
        "clerk_user_id": user_id,
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc)
    }
    await db.search_history.insert_one(search_document)

    # Tavily integration will be added in the search service.
    return {
        "success": True,
        "message": "Search saved. Search service integration is pending.",
        "exam": data.exam,
        "subject": data.subject,
        "topic": data.topic
    }

@router.get("/history")
async def get_search_history(
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    cursor = (
        db.search_history.find(
            {"clerk_user_id": current_user["user_id"]},
            {"_id": 0}
        )
        .sort("created_at", -1)
        .limit(limit)
    )
    history = await cursor.to_list(length=limit)
    return {
        "success": True,
        "total": len(history),
        "history": history
    }

@router.delete("/history")
async def clear_search_history(
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    result = await db.search_history.delete_many({
        "clerk_user_id": current_user["user_id"]
    })

    return {
        "success": True,
        "deleted_count": result.deleted_count,
        "message": "Search history cleared"
    }