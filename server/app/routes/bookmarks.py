from datetime import datetime, timezone
from typing import Literal
from bson import ObjectId
from bson.errors import InvalidId
from pydantic import BaseModel, Field
from fastapi import APIRouter, Depends, HTTPException, Query

from app.core.security import get_current_user
from app.database.mongodb import get_database

router = APIRouter(prefix="/api/bookmarks", tags=["Bookmarks"])

class BookmarkCreate(BaseModel):
    question_id: str | None = None
    question_text: str = Field(min_length=5)
    exam: Literal["UPSC", "GATE", "JEE", "NEET"]
    subject: str
    topic: str
    question_origin: Literal["PYQ", "AI_EXPECTED"]
    source_url: str | None = None


@router.post("/")
async def create_bookmark(
    data: BookmarkCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    document = {
        "clerk_user_id": user_id,
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc)
    }
    # Prevent duplicate bookmarks for the same question.
    if data.question_id:
        existing = await db.bookmarks.find_one({
            "clerk_user_id": user_id,
            "question_id": data.question_id
        })
        if existing:
            raise HTTPException(
                status_code=409,
                detail="Question already bookmarked"
            )

    result = await db.bookmarks.insert_one(document)
    return {
        "success": True,
        "message": "Question bookmarked successfully",
        "bookmark_id": str(result.inserted_id)
    }

@router.get("/")
async def get_bookmarks(
    limit: int = Query(50, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    cursor = (
        db.bookmarks.find(
            {"clerk_user_id": user_id}
        )
        .sort("created_at", -1)
        .limit(limit)
    )

    bookmarks = await cursor.to_list(length=limit)
    for bookmark in bookmarks:
        bookmark["_id"] = str(bookmark["_id"])

    return {
        "success": True,
        "total": len(bookmarks),
        "bookmarks": bookmarks
    }

@router.delete("/{bookmark_id}")
async def delete_bookmark(
    bookmark_id: str,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    try:
        object_id = ObjectId(bookmark_id)
    except InvalidId:
        raise HTTPException(
            status_code=400,
            detail="Invalid bookmark ID"
        )

    result = await db.bookmarks.delete_one({
        "_id": object_id,
        "clerk_user_id": current_user["user_id"]
    })

    if result.deleted_count == 0:
        raise HTTPException(
            status_code=404,
            detail="Bookmark not found"
        )

    return {
        "success": True,
        "message": "Bookmark deleted successfully"
    }