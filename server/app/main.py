from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers

from app.database.mongodb import (
    connect_to_mongodb,
    close_mongodb,
)
from app.database import mongodb as mongodb_module
from app.database.indexes import create_indexes
from app.routes import (
    users_router,
    search_router,
    questions_router,
    ai_router,
    bookmarks_router,
    practice_router
)


_db_startup_error: str | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _db_startup_error
    # Startup (do not crash serverless boot if DB env/network is unavailable)
    try:
        await connect_to_mongodb()
        await create_indexes()
        _db_startup_error = None
    except Exception as exc:
        _db_startup_error = str(exc)
        print(f"Warning: MongoDB startup skipped: {exc}")

    yield

    # Shutdown
    await close_mongodb()


app = FastAPI(
    title=settings.app_name,
    lifespan=lifespan
)


allowed_origins = list({
    origin.rstrip("/")
    for origin in [
        settings.frontend_url,
        "https://your-exam.vercel.app",
        "http://localhost:5173",
    ]
    if origin
})

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://your-exam.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"]
)


register_exception_handlers(app)


@app.get("/")
async def root():
    return {
        "success": True,
        "status": "deployed",
        "message": "YourExam (PrepAI) backend is deployed and running",
        "environment": settings.app_env,
        "health": "/health",
        "docs": "/docs"
    }


@app.get("/health")
async def health():
    db_connected = mongodb_module.database is not None
    return {
        "success": True,
        "message": "PrepAI backend is running",
        "database": "connected" if db_connected else "disconnected",
        **({"database_error": _db_startup_error} if not db_connected and _db_startup_error else {}),
    }
    
app.include_router(users_router)
app.include_router(search_router)
app.include_router(questions_router)
app.include_router(ai_router)
app.include_router(bookmarks_router)
app.include_router(practice_router)