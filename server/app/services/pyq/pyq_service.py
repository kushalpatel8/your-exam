from app.core.exceptions import AIProviderException
from app.services.ai import get_llm_service
from app.services.cache import cache_service
from app.services.search import tavily_service

from app.services.pyq.pyq_prompts import (
    PYQ_EXTRACTION_SYSTEM_PROMPT,
    build_pyq_extraction_prompt,
)

from app.services.pyq.pyq_validator import validate_pyq_list


class PYQService:

    CACHE_NAMESPACE = "pyq_search"

    async def get_pyqs(
        self,
        exam: str,
        subject: str,
        topic: str,
        branch: str | None = None,
        provider: str | None = None,
        max_results: int = 10,
    ) -> dict:

        exam = exam.upper().strip()
        subject = subject.strip()
        topic = topic.strip()

        if exam not in {"UPSC", "GATE", "JEE", "NEET"}:
            raise ValueError("Exam must be UPSC, GATE, JEE, or NEET.")

        if not subject:
            raise ValueError("Subject is required.")

        if not topic:
            raise ValueError("Topic is required.")

        if exam == "GATE" and not branch:
            raise ValueError("GATE branch is required.")

        if exam != "GATE":
            branch = None

        if not 1 <= max_results <= 20:
            raise ValueError("max_results must be between 1 and 20.")

        selected_provider = (provider or "").lower().strip() or None

        # 1. Check temporary MongoDB cache.
        cache_payload = {
            "exam": exam,
            "branch": branch,
            "subject": subject,
            "topic": topic,
            "provider": selected_provider,
            "max_results": max_results,
        }

        cache_key = cache_service.generate_cache_key(
            namespace=self.CACHE_NAMESPACE,
            payload=cache_payload,
        )

        cached_data = await cache_service.get(cache_key)

        if cached_data is not None:
            return {
                **cached_data,
                "cached": True,
            }

        # 2. Check Tavily availability.
        if tavily_service is None:
            raise AIProviderException(
                "Tavily search is not configured. "
                "Please add TAVILY_API_KEY to the backend environment."
            )

        # 3. Retrieve relevant exam material from the web.
        try:
            search_data = await tavily_service.search_exam_material(
                exam=exam,
                subject=subject,
                topic=topic,
                branch=branch,
                search_type="PYQ",
                max_results=max_results,
            )
        except Exception as exc:
            raise AIProviderException(
                f"PYQ web search failed: {str(exc)}"
            ) from exc

        search_results = search_data.get("results", [])

        if not search_results:
            response = {
                "exam": exam,
                "branch": branch,
                "subject": subject,
                "topic": topic,
                "questions": [],
                "sources_searched": 0,
                "cached": False,
            }

            await cache_service.set(
                cache_key=cache_key,
                data=response,
                namespace=self.CACHE_NAMESPACE,
                metadata=cache_payload,
            )

            return response

        # 4. Prepare the extraction prompt.
        prompt = build_pyq_extraction_prompt(
            exam=exam,
            subject=subject,
            topic=topic,
            branch=branch,
            search_results=search_results,
        )

        # 5. Extract structured questions using the selected AI provider.
        try:
            llm = get_llm_service(selected_provider)

            ai_result = await llm.generate_json(
                prompt=prompt,
                system_instruction=PYQ_EXTRACTION_SYSTEM_PROMPT,
            )

        except Exception as exc:
            raise AIProviderException(
                f"PYQ extraction failed: {str(exc)}"
            ) from exc

        if not isinstance(ai_result, dict):
            raise AIProviderException(
                "AI provider returned an invalid response."
            )

        extracted_questions = ai_result.get("questions", [])

        if not isinstance(extracted_questions, list):
            raise AIProviderException(
                "AI provider returned an invalid questions format."
            )

        # 6. Validate the extracted questions.
        valid_questions = validate_pyq_list(
            questions=extracted_questions,
            exam=exam,
        )

        # 7. Return only validated questions.
        response = {
            "exam": exam,
            "branch": branch,
            "subject": subject,
            "topic": topic,
            "questions": valid_questions,
            "sources_searched": len(search_results),
            "cached": False,
        }

        # 8. Store the result temporarily.
        await cache_service.set(
            cache_key=cache_key,
            data=response,
            namespace=self.CACHE_NAMESPACE,
            metadata=cache_payload,
        )

        return response


pyq_service = PYQService()
