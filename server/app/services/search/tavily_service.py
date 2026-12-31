from tavily import AsyncTavilyClient
from app.core.config import settings

class TavilyService:
    """
    Handles live web searches for PrepAI.
    """
    def __init__(self):
        if not settings.tavily_api_key:
            raise ValueError("TAVILY_API_KEY is not configured")

        self.client = AsyncTavilyClient(
            api_key=settings.tavily_api_key
        )

    async def search_web(
        self,
        query: str,
        max_results: int = 10,
        search_depth: str = "basic"
    ) -> dict:
        """
        Perform a general web search.
        """

        if not query or not query.strip():
            raise ValueError("Search query cannot be empty")

        if not 1 <= max_results <= 20:
            raise ValueError("max_results must be between 1 and 20")

        if search_depth not in ("basic", "advanced"):
            raise ValueError("Invalid search depth")

        try:
            response = await self.client.search(
                query=query.strip(),
                search_depth=search_depth,
                topic="general",
                max_results=max_results,
                include_answer=False,
                include_raw_content="markdown"
            )

            results = []

            for item in response.get("results", []):
                results.append({
                    "title": item.get("title"),
                    "url": item.get("url"),
                    "content": item.get("content"),
                    "raw_content": item.get("raw_content"),
                    "score": item.get("score"),
                })

            return {
                "query": query,
                "total_results": len(results),
                "results": results
            }

        except Exception as error:
            raise RuntimeError(
                f"Tavily search failed: {error}"
            ) from error

    async def search_exam_material(
        self,
        exam: str,
        subject: str,
        topic: str,
        branch: str | None = None,
        search_type: str = "TOPIC",
        max_results: int = 10
    ) -> dict:
        """
        Search for UPSC or GATE preparation material.
        """

        exam = exam.upper()
        search_type = search_type.upper()

        if exam not in ("UPSC", "GATE", "JEE", "NEET"):
            raise ValueError("Exam must be UPSC, GATE, JEE, or NEET")

        if exam == "GATE" and not branch:
            raise ValueError("GATE branch is required")

        if search_type not in ("TOPIC", "PYQ", "CONCEPT", "SUBJECT"):
            raise ValueError("Invalid search type")

        if not subject.strip() or not topic.strip():
            raise ValueError("Subject and topic are required")

        if exam == "UPSC":
            exam_context = "UPSC Civil Services Examination India"
        elif exam == "JEE":
            exam_context = "JEE Main and Advanced Engineering Entrance India"
        elif exam == "NEET":
            exam_context = "NEET UG Medical Entrance Examination India"
        else:
            exam_context = f"GATE {branch.upper()} examination India"

        if search_type == "PYQ":
            query = (
                f"{exam_context} previous year question papers "
                f"questions with year subject {subject} topic {topic}"
            )

        elif search_type == "CONCEPT":
            query = (
                f"{exam_context} detailed concept explanation "
                f"{subject} {topic}"
            )

        elif search_type == "SUBJECT":
            query = (
                f"{exam_context} syllabus study material "
                f"important topics {subject} {topic}"
            )

        else:
            query = (
                f"{exam_context} exam preparation study material "
                f"{subject} {topic}"
            )

        return await self.search_web(
            query=query,
            max_results=max_results,
            search_depth="basic"
        )


# Reusable service instance
tavily_service = (
    TavilyService()
    if settings.tavily_api_key
    else None
)
