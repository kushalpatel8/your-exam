from functools import lru_cache
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Application
    app_name: str = "PrepAI"
    app_env: str = "development"
    frontend_url: str = "http://localhost:5173"

    # MongoDB
    mongodb_url: str = Field(validation_alias=AliasChoices("mongodb_url", "mongodb_uri"))
    database_name: str = "prepai"

    # Clerk Authentication
    clerk_secret_key: str = ""
    clerk_jwks_url: str = ""
    clerk_issuer: str = ""

    # AI Providers
    openai_api_key: str = ""
    gemini_api_key: str = ""
    default_llm: str = "gemini"

    # Tavily Search
    tavily_api_key: str = ""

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
