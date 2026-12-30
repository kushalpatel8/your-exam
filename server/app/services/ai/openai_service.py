from functools import lru_cache
from rapidocr_onnxruntime import RapidOCR
from openai import AsyncOpenAI, BadRequestError
from app.core.config import settings
from app.utils.json_parser import extract_json_from_text


@lru_cache
def get_ocr_engine() -> RapidOCR:
    return RapidOCR()


class OpenAIService:
    def __init__(
        self,
        api_key: str | None = None,
        base_url: str | None = None,
        model: str | None = None,
    ):
        resolved_key = api_key or settings.openai_api_key or "free"
        resolved_base_url = base_url if base_url is not None else settings.openai_base_url
        client_kwargs = {"api_key": resolved_key}
        if resolved_base_url:
            client_kwargs["base_url"] = resolved_base_url

        self.client = AsyncOpenAI(**client_kwargs)
        self.model = model or settings.openai_model or "openai"

    async def generate_response(
        self,
        prompt: str,
        system_instruction: str | None = None
    ) -> str:
        """
        Generate a text response using the configured OpenAI-compatible model.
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
                raise RuntimeError("AI returned an empty response")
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
        Generate structured JSON using the configured OpenAI-compatible model.
        """
        messages = []
        if system_instruction:
            messages.append({
                "role": "system",
                "content": system_instruction
            })
        messages.append({
            "role": "user",
            "content": f"{prompt}\n\nRespond ONLY with valid JSON."
        })

        try:
            try:
                response = await self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.3,
                    response_format={"type": "json_object"}
                )
            except BadRequestError:
                # Some free OpenAI-compatible endpoints do not support response_format
                response = await self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    temperature=0.3
                )

            result = response.choices[0].message.content
            if not result:
                raise RuntimeError("AI returned an empty JSON response")

            return extract_json_from_text(result)
        except ValueError as error:
            raise RuntimeError(
                f"AI returned invalid JSON: {error}"
            ) from error
        except Exception as error:
            raise RuntimeError(
                f"OpenAI JSON generation failed: {error}"
            ) from error

    async def extract_topic_from_image(
        self,
        image_bytes: bytes,
        mime_type: str,
        exam: str,
        branch: str | None = None,
    ) -> dict:
        """
        Extract question text via local OCR, then identify subject and topic with the LLM.
        """
        try:
            ocr_result, _ = get_ocr_engine()(image_bytes)
            extracted_lines = [item[1] for item in (ocr_result or []) if len(item) >= 2]
            ocr_text = " ".join(extracted_lines).strip()
        except Exception as error:
            raise RuntimeError(f"Image OCR failed: {error}") from error

        if not ocr_text:
            raise RuntimeError(
                "No readable text was detected in the uploaded photo. Please upload a clearer image."
            )

        branch_text = f" ({branch})" if exam == "GATE" and branch else ""
        prompt = f"""
Below is OCR text extracted from a {exam}{branch_text} question or study photo:
\"\"\"{ocr_text}\"\"\"

Return ONLY valid JSON with these exact keys:
{{
  "extracted_text": "cleanly formatted question or text from the OCR",
  "subject": "most relevant {exam} subject",
  "topic": "concise 2-6 word searchable topic",
  "answer": "correct option/answer to the uploaded question, or null if not a question",
  "explanation": "concise step-by-step explanation of the answer, or summary if not a question"
}}
""".strip()

        parsed = await self.generate_json(
            prompt=prompt,
            system_instruction="You are an expert UPSC and GATE academic classifier. Return valid JSON only.",
        )
        if not isinstance(parsed, dict):
            raise RuntimeError("Topic classification returned invalid JSON")

        parsed.setdefault("extracted_text", ocr_text)
        return parsed
