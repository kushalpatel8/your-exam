from functools import lru_cache
from app.core.config import settings
from app.services.ai.gemini_service import GeminiService
from app.services.ai.openai_service import OpenAIService

@lru_cache
def get_gemini_service():
    """
    Return a reusable Gemini service instance.
    """
    return GeminiService()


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
    - gemini
    - openai
    """

    selected_provider = (
        provider or settings.default_llm
    ).strip().lower()

    if selected_provider == "gemini":
        return get_gemini_service()

    elif selected_provider == "openai":
        return get_openai_service()

    else:
        raise ValueError(
            f"Unsupported AI provider: {selected_provider}"
        )