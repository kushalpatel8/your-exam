import asyncio
import time
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile
from app.core.security import get_current_user
from app.database.mongodb import get_database
from app.schemas.search_schema import SearchRequest
from app.services.ai import get_llm_service
from app.services.pyq import pyq_service
from app.services.search import tavily_service

router = APIRouter(prefix="/api/search", tags=["Search"])


@router.post("/")
async def search_topic(
    data: SearchRequest,
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    user_id = current_user["user_id"]
    search_document = {
        "clerk_user_id": user_id,
        **data.model_dump(),
        "created_at": datetime.now(timezone.utc)
    }
    await db.search_history.insert_one(search_document)

    if tavily_service is None:
        raise HTTPException(
            status_code=503,
            detail="Tavily search is not configured. Add TAVILY_API_KEY to server/.env."
        )

    try:
        search_result = await tavily_service.search_exam_material(
            exam=data.exam,
            subject=data.subject or data.topic,
            topic=data.topic,
            branch=data.branch,
            search_type=data.search_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    results = search_result.get("results", [])
    return {
        "success": True,
        "exam": data.exam,
        "subject": data.subject,
        "topic": data.topic,
        "total_results": len(results),
        "results": results,
        "message": "Search completed successfully"
    }


@router.get("/history")
async def get_search_history(
    limit: int = Query(20, ge=1, le=100),
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    cursor = (
        db.search_history.find(
            {"clerk_user_id": current_user["user_id"]},
            {"_id": 0}
        )
        .sort("created_at", -1)
        .limit(limit)
    )
    history = await cursor.to_list(length=limit)
    return {
        "success": True,
        "total": len(history),
        "history": history
    }


@router.delete("/history")
async def clear_search_history(
    current_user: dict = Depends(get_current_user)
):
    db = get_database()
    result = await db.search_history.delete_many({
        "clerk_user_id": current_user["user_id"]
    })

    return {
        "success": True,
        "deleted_count": result.deleted_count,
        "message": "Search history cleared"
    }


ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp", "image/gif"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


@router.post("/by-image")
async def search_by_image(
    file: UploadFile = File(...),
    exam: str = Form("UPSC"),
    branch: str | None = Form(None),
    subject: str | None = Form(None),
    current_user: dict = Depends(get_current_user),
):
    started_at = time.monotonic()
    normalized_exam = exam.strip().upper()
    if normalized_exam not in {"UPSC", "GATE", "JEE", "NEET"}:
        raise HTTPException(status_code=400, detail="Exam must be UPSC, GATE, JEE, or NEET.")
    if normalized_exam == "GATE" and not (branch and branch.strip()):
        raise HTTPException(status_code=400, detail="GATE branch is required.")

    content_type = (file.content_type or "").lower()
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported image format. Upload PNG, JPEG, WEBP, or GIF.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image must be 5 MB or smaller.")

    normalized_branch = branch.strip().upper() if normalized_exam == "GATE" and branch else None

    try:
        llm = get_llm_service("groq")
        vision_data = await llm.extract_topic_from_image(
            image_bytes=image_bytes,
            mime_type=content_type,
            exam=normalized_exam,
            branch=normalized_branch,
        )
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc

    extracted_text = (vision_data.get("extracted_text") or "").strip()
    detected_subject = (subject or vision_data.get("subject") or "General").strip()
    detected_topic = (vision_data.get("topic") or extracted_text[:80] or detected_subject).strip()
    uploaded_answer = (vision_data.get("answer") or "").strip() or None
    uploaded_explanation = (vision_data.get("explanation") or "").strip() or None

    db = get_database()
    await db.search_history.insert_one({
        "clerk_user_id": current_user["user_id"],
        "exam": normalized_exam,
        "branch": normalized_branch,
        "subject": detected_subject,
        "topic": detected_topic,
        "search_type": "IMAGE",
        "created_at": datetime.now(timezone.utc),
    })

    related_pyqs: list[dict] = []
    expected_questions: list[dict] = []

    exp_prompt = f"""
Based on this {normalized_exam} photo query:
Topic: {detected_topic}
Subject: {detected_subject}
Extracted Text: {extracted_text}

Generate 4 expected exam questions in strict JSON:
{{
  "questions": [
    {{
      "question_text": "...",
      "question_type": "MCQ",
      "options": ["A) ...", "B) ...", "C) ...", "D) ..."],
      "correct_answer": "A",
      "explanation": "...",
      "difficulty": "MEDIUM",
      "question_origin": "AI_EXPECTED"
    }}
  ]
}}
""".strip()

    pyq_task = pyq_service.get_pyqs(
        exam=normalized_exam,
        subject=detected_subject,
        topic=detected_topic,
        branch=normalized_branch,
        provider="groq",
        max_results=5,
    )
    exp_task = llm.generate_json(
        prompt=exp_prompt,
        system_instruction="You are an expert UPSC, GATE, JEE, and NEET question designer. Return valid JSON only.",
    )

    remaining_budget = max(1.0, 8.0 - (time.monotonic() - started_at))
    try:
        pyq_res, exp_res = await asyncio.wait_for(
            asyncio.gather(pyq_task, exp_task, return_exceptions=True),
            timeout=remaining_budget,
        )
    except asyncio.TimeoutError:
        pyq_res, exp_res = None, None

    if isinstance(pyq_res, dict):
        related_pyqs = pyq_res.get("questions", [])

    if isinstance(exp_res, dict):
        for q in exp_res.get("questions", []):
            if isinstance(q, dict) and q.get("question_text"):
                q["question_origin"] = "AI_EXPECTED"
                expected_questions.append(q)

    return {
        "success": True,
        "exam": normalized_exam,
        "branch": normalized_branch,
        "extracted_text": extracted_text,
        "subject": detected_subject,
        "topic": detected_topic,
        "uploaded_answer": uploaded_answer,
        "uploaded_explanation": uploaded_explanation,
        "related_pyqs": related_pyqs,
        "expected_questions": expected_questions,
        "message": "Photo search completed successfully",
    }
