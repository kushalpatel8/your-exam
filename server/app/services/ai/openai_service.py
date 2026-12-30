import json
from openai import AsyncOpenAI
from app.core.config import settings

class OpenAIService:
    def __init__(self):
        if not settings.openai_api_key:
            raise ValueError("OPENAI_API_KEY is not configured")
        self.client = AsyncOpenAI(
            api_key=settings.openai_api_key
        )
        self.model = "gpt-4.1-mini"

    async def generate_response(
        self,
        prompt: str,
        system_instruction: str | None = None
    ) -> str:
        """
        Generate a text response using OpenAI.
        """
        try:
            messages = []
            if system_instruction:
                messages.append({
                    "role": "system",
                    "content": system_instruction
                })
            messages.append({
                "role": "user",
                "content": prompt
            })
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.4
            )
            result = response.choices[0].message.content
            if not result:
                raise RuntimeError("OpenAI returned an empty response")
            return result

        except Exception as error:
            raise RuntimeError(
                f"OpenAI generation failed: {error}"
            ) from error

    async def generate_json(
        self,
        prompt: str,
        system_instruction: str | None = None
    ) -> dict | list:
        """
        Generate structured JSON using OpenAI.
        """
        try:
            messages = []
            if system_instruction:
                messages.append({
                    "role": "system",
                    "content": system_instruction
                })
            messages.append({
                "role": "user",
                "content": prompt
            })
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.3,
                response_format={
                    "type": "json_object"
                }
            )
            result = response.choices[0].message.content
            if not result:
                raise RuntimeError("OpenAI returned an empty JSON response")

            parsed_result = json.loads(result)

            if not isinstance(parsed_result, (dict, list)):
                raise RuntimeError("OpenAI returned an invalid JSON structure")

            return parsed_result
        except json.JSONDecodeError as error:
            raise RuntimeError(
                "OpenAI returned invalid JSON"
            ) from error
        except Exception as error:
            raise RuntimeError(
                f"OpenAI JSON generation failed: {error}"
            ) from error

    async def close(self):
        """
        Close the OpenAI asynchronous HTTP client.
        """
        await self.client.close()
