import hashlib
import json

from datetime import datetime, timedelta, timezone
from typing import Any

from app.core.config import settings
from app.database.mongodb import get_database


class CacheService:
    """
    Reusable MongoDB cache service for PrepAI.
    """

    COLLECTION_NAME = "ai_cache"

    @staticmethod
    def generate_cache_key(
        namespace: str,
        payload: dict
    ) -> str:
        """
        Generate a deterministic SHA-256 cache key.
        """

        normalized_data = {
            "namespace": namespace,
            "payload": payload
        }

        serialized_data = json.dumps(
            normalized_data,
            sort_keys=True,
            separators=(",", ":"),
            default=str
        )

        return hashlib.sha256(
            serialized_data.encode("utf-8")
        ).hexdigest()

    async def get(
        self,
        cache_key: str
    ) -> dict | None:
        """
        Retrieve a non-expired cache document.
        """

        db = get_database()
        now = datetime.now(timezone.utc)

        document = await db[self.COLLECTION_NAME].find_one({
            "cache_key": cache_key,
            "expires_at": {"$gt": now}
        })

        if not document:
            return None

        return document.get("data")

    async def set(
        self,
        cache_key: str,
        data: Any,
        ttl: int | None = None,
        namespace: str = "general",
        metadata: dict | None = None
    ) -> bool:
        """
        Store or update a cache document.

        ttl is measured in seconds.
        """

        db = get_database()

        ttl_seconds = (
            ttl if ttl is not None else settings.cache_ttl
        )

        if ttl_seconds <= 0:
            raise ValueError("Cache TTL must be greater than zero")

        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(seconds=ttl_seconds)

        document = {
            "cache_key": cache_key,
            "namespace": namespace,
            "data": data,
            "created_at": now,
            "expires_at": expires_at
        }

        if metadata:
            document["metadata"] = metadata

        await db[self.COLLECTION_NAME].update_one(
            {"cache_key": cache_key},
            {"$set": document},
            upsert=True
        )

        return True

    async def delete(
        self,
        cache_key: str
    ) -> bool:
        """
        Delete one cache entry.
        """

        db = get_database()

        result = await db[self.COLLECTION_NAME].delete_one({
            "cache_key": cache_key
        })

        return result.deleted_count > 0

    async def clear_namespace(
        self,
        namespace: str
    ) -> int:
        """
        Delete all cache entries belonging to a namespace.
        """

        db = get_database()

        result = await db[self.COLLECTION_NAME].delete_many({
            "namespace": namespace
        })

        return result.deleted_count

    async def clear_expired(self) -> int:
        """
        Manually delete expired cache documents.
        MongoDB TTL cleanup also runs automatically.
        """

        db = get_database()
        now = datetime.now(timezone.utc)

        result = await db[self.COLLECTION_NAME].delete_many({
            "expires_at": {"$lte": now}
        })

        return result.deleted_count


# Reusable cache service instance
cache_service = CacheService()
