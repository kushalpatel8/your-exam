from app.database.mongodb import get_database

async def create_indexes():
    """
    Create indexes for PrepAI MongoDB collections.
    """
    db = get_database()
    # --------------------------------
    # USERS COLLECTION
    # --------------------------------
    await db.users.create_index(
        "clerk_user_id",
        unique=True,
        name="unique_clerk_user_id"
    )

    await db.users.create_index(
        "email",
        name="user_email_index"
    )
    # --------------------------------
    # SEARCH HISTORY COLLECTION
    # --------------------------------

    await db.search_history.create_index(
        [
            ("clerk_user_id", 1),
            ("created_at", -1)
        ],
        name="user_search_history_index"
    )

    await db.search_history.create_index(
        [
            ("exam", 1),
            ("subject", 1),
            ("topic", 1)
        ],
        name="search_topic_index"
    )
    # --------------------------------
    # BOOKMARKS COLLECTION
    # --------------------------------
    await db.bookmarks.create_index(
        [
            ("clerk_user_id", 1),
            ("created_at", -1)
        ],
        name="user_bookmarks_index"
    )

    await db.bookmarks.create_index(
        [
            ("clerk_user_id", 1),
            ("question_id", 1)
        ],
        name="user_question_bookmark_index"
    )

    # --------------------------------
    # PRACTICE SESSIONS COLLECTION
    # --------------------------------

    await db.practice_sessions.create_index(
        [
            ("clerk_user_id", 1),
            ("started_at", -1)
        ],
        name="user_practice_history_index"
    )

    await db.practice_sessions.create_index(
        "completed_at",
        name="practice_completed_at_index"
    )

    # --------------------------------
    # AI CACHE COLLECTION
    # --------------------------------
    await db.ai_cache.create_index(
        "cache_key",
        unique=True,
        name="unique_cache_key"
    )

    # Automatically delete expired cache documents.
    # expires_at must be a BSON datetime.
    await db.ai_cache.create_index(
        "expires_at",
        expireAfterSeconds=0,
        name="ai_cache_ttl_index"
    )
    print("MongoDB indexes created successfully.")