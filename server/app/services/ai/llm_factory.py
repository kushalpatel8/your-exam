from functools import lru_cache
from app.core.config import settings
from app.services.ai.openai_service import OpenAIService


@lru_cache
def get_groq_service():
    """
    Return a reusable Groq service instance (OpenAI-compatible).
    """
    if not settings.groq_api_key:
        raise ValueError("GROQ_API_KEY is not configured")
    return OpenAIService(
        api_key=settings.groq_api_key,
        base_url=settings.groq_base_url,
        model=settings.groq_model,
    )


@lru_cache
def get_openai_service():
    """
    Return a reusable OpenAI service instance.
    """
    return OpenAIService()


def get_llm_service(provider: str | None = None):
    """
    Select an AI provider.
    Supported providers:
    - groq (default)
    - openai
    """
    selected_provider = (provider or settings.default_llm or "groq").strip().lower()

    if selected_provider == "groq":
        return get_groq_service()

    if selected_provider == "openai":
        return get_openai_service()

    raise ValueError(f"Unsupported AI provider: {selected_provider}")
