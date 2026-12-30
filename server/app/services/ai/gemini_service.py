import json
from google import genai
from google.genai import types
from app.core.config import settings

class GeminiService:
    def __init__(self):
        if not settings.gemini_api_key:
            raise ValueError("GEMINI_API_KEY is not configured")

        self.client = genai.Client(
            api_key=settings.gemini_api_key
        )

        self.model = "gemini-2.5-flash"

    async def generate_response(
        self,
        prompt: str,
        system_instruction: str | None = None
    ) -> str:
        """
        Generate a text response using Gemini.
        """
        try:
            response = await self.client.aio.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.4
                )
            )
            if not response.text:
                raise RuntimeError("Gemini returned an empty response")
            return response.text
        except Exception as error:
            raise RuntimeError(
                f"Gemini generation failed: {error}"
            ) from error

    async def generate_json(
        self,
        prompt: str,
        system_instruction: str | None = None
    ) -> dict | list:
        """
        Generate structured JSON using Gemini.
        """
        try:
            response = await self.client.aio.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    temperature=0.3,
                    response_mime_type="application/json"
                )
            )
            if not response.text:
                raise RuntimeError("Gemini returned an empty response")
            return json.loads(response.text)

        except json.JSONDecodeError as error:
            raise RuntimeError(
                "Gemini returned invalid JSON"
            ) from error

        except Exception as error:
            raise RuntimeError(
                f"Gemini JSON generation failed: {error}"
            ) from error