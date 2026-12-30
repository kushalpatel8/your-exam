from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.user_schema import UserCreate, UserUpdate

router = APIRouter(prefix="/api/users", tags=["Users"])


@router.post("/sync")
async def sync_user_profile(
    data: UserCreate,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    now = datetime.now(timezone.utc)

    await db.users.update_one(
        {"clerk_user_id": user_id},
        {
            "$set": {
                "email": data.email,
                "full_name": data.full_name,
                "exam_preference": data.exam_preference,
                "gate_branch": data.gate_branch,
                "updated_at": now,
            },
            "$setOnInsert": {
                "clerk_user_id": user_id,
                "created_at": now,
            },
        },
        upsert=True,
    )

    user = await db.users.find_one(
        {"clerk_user_id": user_id},
        {"_id": 0}
    )
    return {
        "success": True,
        "message": "User profile synced successfully",
        "user": user,
    }


@router.get("/me")
async def get_my_profile(
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    user = await db.users.find_one(
        {"clerk_user_id": user_id},
        {"_id": 0}
    )
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User profile not found"
        )
    return {
        "success": True,
        "user": user
    }


@router.patch("/me")
async def update_my_profile(
    data: UserUpdate,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    updates = data.model_dump(exclude_unset=True)
    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No update fields provided"
        )
    updates["updated_at"] = datetime.now(timezone.utc)
    result = await db.users.update_one(
        {"clerk_user_id": user_id},
        {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(
            status_code=404,
            detail="User profile not found"
        )
    user = await db.users.find_one(
        {"clerk_user_id": user_id},
        {"_id": 0}
    )
    return {
        "success": True,
        "message": "Profile updated successfully",
        "user": user
    }
