from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers

from app.database.mongodb import (
    connect_to_mongodb,
    close_mongodb
)
from app.database.indexes import create_indexes
from app.routes import (
    users_router,
    search_router,
    questions_router,
    ai_router,
    bookmarks_router,
    practice_router
)


@asynccontextmanager
async def lifespan(app: FastAPI):

    # Startup
    await connect_to_mongodb()
    await create_indexes()

    yield

    # Shutdown
    await close_mongodb()


app = FastAPI(
    title=settings.app_name,
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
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
    return {
        "success": True,
        "message": "PrepAI backend is running"
    }
    
app.include_router(users_router)
app.include_router(search_router)
app.include_router(questions_router)
app.include_router(ai_router)
app.include_router(bookmarks_router)
app.include_router(practice_router)