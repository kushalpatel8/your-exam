from app.utils.validators import clean_text, normalize_branch, normalize_exam


def normalize_topic_text(text: str) -> str:
    """Normalize a topic or subject string for consistent caching and search."""
    return clean_text(text)


def build_search_keywords(
    exam: str,
    subject: str,
    topic: str,
    branch: str | None = None,
) -> list[str]:
    """Build deduplicated lowercase search keywords for UPSC/GATE queries."""
    normalized_exam = normalize_exam(exam)
    normalized_branch = normalize_branch(normalized_exam, branch)

    parts = [
        normalized_exam.lower(),
        normalized_branch.lower() if normalized_branch else "",
        clean_text(subject).lower(),
        clean_text(topic).lower(),
    ]
    keywords: list[str] = []
    for part in parts:
        if part and part not in keywords:
            keywords.append(part)
    return keywords
