from bson import ObjectId


def serialize_mongo_doc(doc: dict | None) -> dict | None:
    """Return a shallow copy of a MongoDB document with `_id` converted to str."""
    if doc is None:
        return None
    serialized = dict(doc)
    if "_id" in serialized and isinstance(serialized["_id"], ObjectId):
        serialized["_id"] = str(serialized["_id"])
    return serialized


def serialize_mongo_list(docs: list[dict]) -> list[dict]:
    """Serialize a list of MongoDB documents."""
    return [serialize_mongo_doc(doc) for doc in docs if doc is not None]


def clamp_limit(limit: int, min_value: int = 1, max_value: int = 100) -> int:
    """Clamp pagination limits within safe bounds."""
    return max(min_value, min(limit, max_value))
