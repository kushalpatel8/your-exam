from fastapi import APIRouter, Depends, HTTPException
from app.core.config import settings
from app.core.exceptions import AIProviderException
from app.core.security import get_current_user
from app.schemas.ai_schema import AIRequest
from app.services.ai import get_llm_service
from app.services.cache import cache_service
from app.services.pyq import pyq_service

router = APIRouter(prefix="/api/ai", tags=["AI"])


EXPECTED_SYSTEM_PROMPT = """
You are an expert UPSC Civil Services and GATE examination question designer.
Generate realistic, exam-accurate expected questions strictly in valid JSON.
""".strip()


def _build_expected_prompt(data: AIRequest) -> str:
    branch_text = f" ({data.branch})" if data.exam == "GATE" and data.branch else ""
    return f"""
Generate {data.expected_question_count} expected {data.exam}{branch_text} questions on:
Subject: {data.subject}
Topic: {data.topic}
Difficulty: {data.difficulty}

Return strictly valid JSON:
{{
  "questions": [
    {{
      "question_text": "...",
      "question_type": "MCQ",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correct_answer": "A",
      "explanation": "...",
      "difficulty": "{data.difficulty}",
      "question_origin": "AI_EXPECTED"
    }}
  ]
}}
""".strip()


@router.post("/generate")
async def generate_questions(
    data: AIRequest,
    current_user: dict = Depends(get_current_user)
):
    provider = (data.provider or settings.default_llm).lower().strip()
    related_pyqs: list[dict] = []
    expected_questions: list[dict] = []
    cached = False

    try:
        if data.include_pyq:
            pyq_result = await pyq_service.get_pyqs(
                exam=data.exam,
                subject=data.subject,
                topic=data.topic,
                branch=data.branch,
                provider=provider,
            )
            related_pyqs = pyq_result.get("questions", [])
            cached = cached or bool(pyq_result.get("cached", False))

        if data.include_expected:
            exp_payload = {
                "exam": data.exam,
                "branch": data.branch if data.exam == "GATE" else None,
                "subject": data.subject.strip(),
                "topic": data.topic.strip(),
                "difficulty": data.difficulty,
                "count": data.expected_question_count,
                "provider": provider,
            }
            exp_key = cache_service.generate_cache_key(
                namespace="expected_questions",
                payload=exp_payload,
            )
            exp_cached = await cache_service.get(exp_key)

            if exp_cached is not None:
                expected_questions = exp_cached.get("questions", [])
                cached = True
            else:
                llm = get_llm_service(provider)
                ai_result = await llm.generate_json(
                    prompt=_build_expected_prompt(data),
                    system_instruction=EXPECTED_SYSTEM_PROMPT,
                )
                raw_expected = ai_result.get("questions", []) if isinstance(ai_result, dict) else []
                for q in raw_expected:
                    if isinstance(q, dict) and q.get("question_text"):
                        q.setdefault("question_type", "MCQ")
                        q.setdefault("options", [])
                        q.setdefault("difficulty", data.difficulty)
                        q["question_origin"] = "AI_EXPECTED"
                        expected_questions.append(q)

                await cache_service.set(
                    cache_key=exp_key,
                    data={"questions": expected_questions},
                    namespace="expected_questions",
                    metadata=exp_payload,
                )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except AIProviderException:
        raise
    except Exception as exc:
        raise AIProviderException(f"AI generation failed: {exc}") from exc

    return {
        "success": True,
        "exam": data.exam,
        "subject": data.subject,
        "topic": data.topic,
        "provider": provider,
        "related_pyqs": related_pyqs,
        "expected_questions": expected_questions,
        "cached": cached,
        "message": "AI results generated successfully",
    }


@router.post("/explain")
async def explain_topic(
    data: AIRequest,
    current_user: dict = Depends(get_current_user)
):
    provider = (data.provider or settings.default_llm).lower().strip()
    cache_payload = {
        "exam": data.exam,
        "branch": data.branch if data.exam == "GATE" else None,
        "subject": data.subject.strip(),
        "topic": data.topic.strip(),
        "provider": provider,
    }
    cache_key = cache_service.generate_cache_key(
        namespace="topic_explain_v2",
        payload=cache_payload,
    )
    cached_explanation = await cache_service.get(cache_key)
    if cached_explanation is not None:
        return {
            "success": True,
            "exam": data.exam,
            "subject": data.subject,
            "topic": data.topic,
            "provider": provider,
            "structured": cached_explanation.get("structured"),
            "explanation": cached_explanation.get("explanation", ""),
            "cached": True,
        }

    branch_text = f" ({data.branch})" if data.exam == "GATE" and data.branch else ""
    prompt = f"""
Explain the {data.exam}{branch_text} topic "{data.topic}" under subject "{data.subject}".
Return ONLY a valid JSON object (no markdown fences, no extra prose) with this exact structure:
{{
  "title": "Short clear topic title",
  "overview": "2-3 crisp sentences summarizing the topic and its exam relevance.",
  "core_concepts": [
    {{
      "heading": "Concept name",
      "points": ["Concise bullet 1", "Concise bullet 2"]
    }}
  ],
  "exam_traps": [
    {{
      "trap": "Common mistake or trap",
      "clarification": "Exact rule or distinction to remember"
    }}
  ],
  "quick_revision": [
    {{
      "term": "Key term / fact",
      "takeaway": "One-line takeaway",
      "example": "Concrete exam example"
    }}
  ],
  "exam_tip": "High-yield Prelims/Mains or GATE problem-solving tip"
}}
""".strip()

    try:
        llm = get_llm_service(provider)
        structured = await llm.generate_json(
            prompt=prompt,
            system_instruction="You are an expert UPSC and GATE mentor. Return clean, accurate, structured JSON only without markdown symbols.",
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise AIProviderException(f"AI explanation failed: {exc}") from exc

    plain_summary = structured.get("overview", "") if isinstance(structured, dict) else str(structured)

    await cache_service.set(
        cache_key=cache_key,
        data={"structured": structured, "explanation": plain_summary},
        namespace="topic_explain_v2",
        metadata=cache_payload,
    )

    return {
        "success": True,
        "exam": data.exam,
        "subject": data.subject,
        "topic": data.topic,
        "provider": provider,
        "structured": structured,
        "explanation": plain_summary,
        "cached": False,
    }
