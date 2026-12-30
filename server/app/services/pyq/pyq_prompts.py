PYQ_EXTRACTION_SYSTEM_PROMPT = """
You are a careful examination-question researcher.

Your task is to identify historical Previous Year Questions (PYQs)
from the supplied web search results.

STRICT RULES:
1. Extract only questions supported by the supplied search results.
2. Never invent a question, exam year, subject, paper, or source.
3. Do not treat an AI-generated practice question as a historical PYQ.
4. Set exam_year to null if the year is not explicitly supported.
5. Include the original source URL for every extracted question.
6. If a result contains only a topic or a discussion, do not convert
   it into a historical question.
7. Preserve the original meaning of the question.
8. If the source does not contain enough information, skip it.
9. Do not claim that a question appeared in an exam unless the
   supplied evidence supports that claim.

Return valid JSON only.
"""

def build_pyq_extraction_prompt(
    exam: str,
    subject: str,
    topic: str,
    search_results: list[dict],
    branch: str | None = None,
) -> str:
    results_text = []

    for index, result in enumerate(search_results, start=1):
        results_text.append(
            f"""
SOURCE {index}
Title: {result.get("title", "")}
URL: {result.get("url", "")}
Content: {result.get("content", "")}
"""
        )

    sources = "\n".join(results_text)

    return f"""
Find historical Previous Year Questions from the following
retrieved search results.

EXAM: {exam}
BRANCH: {branch or "Not applicable"}
SUBJECT: {subject}
TOPIC: {topic}

SEARCH RESULTS:
{sources}

Return this JSON structure:

{{
    "questions": [
        {{
            "question_text": "Original question text",
            "exam": "{exam}",
            "branch": "{branch or ""}",
            "subject": "{subject}",
            "topic": "{topic}",
            "question_type": "MCQ",
            "options": [],
            "correct_answer": null,
            "explanation": null,
            "difficulty": "Medium",
            "question_origin": "PYQ",
            "exam_year": null,
            "source": {{
                "title": "Source title",
                "url": "https://example.com",
                "source_type": "Official"
            }}
        }}
    ]
}}

Allowed question_type values:
MCQ, MSQ, NAT, DESCRIPTIVE

Allowed difficulty values:
Easy, Medium, Hard

Allowed source_type values:
Official, Educational, Other

If no verifiable historical questions are found, return:
{{"questions": []}}

Do not include markdown or explanations outside the JSON.
"""
