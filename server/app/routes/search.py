from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.search_schema import SearchRequest
from app.services.search import tavily_service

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

    if tavily_service is None:
        raise HTTPException(
            status_code=503,
            detail="Tavily search is not configured. Add TAVILY_API_KEY to server/.env."
        )

    try:
        search_result = await tavily_service.search_exam_material(
            exam=data.exam,
            subject=data.subject or data.topic,
            topic=data.topic,
            branch=data.branch,
            search_type=data.search_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    results = search_result.get("results", [])
    return {
        "success": True,
        "exam": data.exam,
        "subject": data.subject,
        "topic": data.topic,
        "total_results": len(results),
        "results": results,
        "message": "Search completed successfully"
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
