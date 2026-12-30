from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.search_schema import SearchRequest
from app.services.search import tavily_service
from app.services.cache import cache_service

router = APIRouter(prefix="/api/search", tags=["Search"])

@router.post("/")
async def search_topic(
    data: SearchRequest,
    current_user: dict = Depends(get_current_user)
):
    if tavily_service is None:
        raise HTTPException(
            status_code=503,
            detail="Tavily API key is not configured"
        )

    db = get_database()

    # Normalize search parameters
    search_payload = {
        "exam": data.exam,
        "branch": data.branch,
        "subject": data.subject or "General",
        "topic": data.topic.strip(),
        "search_type": data.search_type,
        "max_results": 10
    }

    # Generate unique cache key
    cache_key = cache_service.generate_cache_key(
        namespace="tavily_search",
        payload=search_payload
    )

    try:
        # 1. Check MongoDB cache
        cached_result = await cache_service.get(cache_key)

        if cached_result is not None:
            search_result = cached_result
            cache_hit = True

        else:
            # 2. Perform live Tavily search
            search_result = await tavily_service.search_exam_material(
                exam=data.exam,
                branch=data.branch,
                subject=data.subject or "General",
                topic=data.topic,
                search_type=data.search_type,
                max_results=10
            )

            # 3. Store result in MongoDB cache
            await cache_service.set(
                cache_key=cache_key,
                data=search_result,
                namespace="tavily_search",
                metadata=search_payload
            )

            cache_hit = False

        # 4. Save user's search history
        await db.search_history.insert_one({
            "clerk_user_id": current_user["user_id"],
            **data.model_dump(),
            "created_at": datetime.now(timezone.utc),
            "cache_hit": cache_hit
        })

        # 5. Return search response
        return {
            "success": True,
            "exam": data.exam,
            "subject": data.subject or "General",
            "topic": data.topic,
            "search_type": data.search_type,
            "cached": cache_hit,
            "total_results": search_result["total_results"],
            "results": search_result["results"]
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except RuntimeError:
        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve search results"
        )


@router.get("/history")
async def get_search_history(
    limit: int = 20,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    limit = max(1, min(limit, 100))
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