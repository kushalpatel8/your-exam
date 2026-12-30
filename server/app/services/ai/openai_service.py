import httpx
from openai import AsyncOpenAI, BadRequestError
from app.core.config import settings
from app.utils.json_parser import extract_json_from_text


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
        Extract question text via lightweight OCR API, then classify & solve with Groq.
        """
        ext = mime_type.split("/")[-1] if "/" in mime_type else "png"
        try:
            async with httpx.AsyncClient(timeout=20.0) as http:
                ocr_res = await http.post(
                    "https://api.ocr.space/parse/image",
                    data={
                        "apikey": settings.ocr_space_api_key or "helloworld",
                        "language": "eng",
                        "OCREngine": "2",
                    },
                    files={"file": (f"upload.{ext}", image_bytes, mime_type)},
                )
                ocr_res.raise_for_status()
                payload = ocr_res.json()
                parsed_results = payload.get("ParsedResults") or []
                ocr_text = " ".join(
                    (item.get("ParsedText") or "").strip()
                    for item in parsed_results
                ).strip()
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
