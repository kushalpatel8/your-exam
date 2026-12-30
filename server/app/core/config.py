from functools import lru_cache
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application
    app_name: str = "PrepAI"
    app_env: str = "development"
    frontend_url: str = "https://your-exam.vercel.app"

    # MongoDB
    mongodb_url: str = Field(
        default="",
        validation_alias=AliasChoices("mongodb_url", "mongodb_uri"),
    )
    database_name: str = "prepai"

    # Clerk Authentication
    clerk_secret_key: str = ""
    clerk_jwks_url: str = ""
    clerk_issuer: str = ""

    # AI Providers
    groq_api_key: str = ""
    groq_base_url: str = "https://api.groq.com/openai/v1"
    groq_model: str = "openai/gpt-oss-120b"
    openai_api_key: str = "free"
    openai_base_url: str = "https://text.pollinations.ai/openai"
    openai_model: str = "openai"
    default_llm: str = "groq"

    # Tavily Search & OCR
    tavily_api_key: str = ""
    ocr_space_api_key: str = "helloworld"

    # Cache
    cache_ttl: int = 3600

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
