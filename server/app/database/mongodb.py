from pymongo import AsyncMongoClient
from pymongo.errors import PyMongoError
from app.core.config import settings


# Global MongoDB client and database references
mongo_client = None
database = None

async def connect_to_mongodb():
    """
    Establish an asynchronous connection to MongoDB Atlas.
    """
    global mongo_client, database
    if not settings.mongodb_url:
        raise RuntimeError("MONGODB_URI is not configured")
    try:
        mongo_client = AsyncMongoClient(
            settings.mongodb_url,
            serverSelectionTimeoutMS=5000
        )

        # Verify MongoDB connection
        await mongo_client.admin.command("ping")

        # Select PrepAI database
        database = mongo_client[settings.database_name]
        print("MongoDB connected successfully.")

    except PyMongoError as error:
        if mongo_client is not None:
            await mongo_client.close()

        mongo_client = None
        database = None

        raise RuntimeError(
            f"MongoDB connection failed: {error}"
        ) from error


def get_database():
    """
    Return the active database instance.
    """
    if database is None:
        raise RuntimeError(
            "MongoDB is not connected. "
            "Check the application lifespan."
        )
    return database


async def close_mongodb():
    """
    Close MongoDB connection during application shutdown.
    """
    global mongo_client, database
    if mongo_client is not None:
        await mongo_client.close()

    mongo_client = None
    database = None
    print("MongoDB connection closed.")