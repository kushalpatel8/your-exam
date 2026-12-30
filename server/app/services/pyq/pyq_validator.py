from datetime import datetime
from urllib.parse import urlparse


ALLOWED_QUESTION_TYPES = {
    "MCQ",
    "MSQ",
    "NAT",
    "DESCRIPTIVE",
}

ALLOWED_DIFFICULTIES = {
    "Easy",
    "Medium",
    "Hard",
}

ALLOWED_SOURCE_TYPES = {
    "Official",
    "Educational",
    "Other",
}


def is_valid_url(url: str) -> bool:
    if not isinstance(url, str):
        return False

    parsed = urlparse(url.strip())

    return (
        parsed.scheme in {"http", "https"}
        and bool(parsed.netloc)
    )


def validate_pyq(question: dict, exam: str) -> bool:
    if not isinstance(question, dict):
        return False

    question_text = question.get("question_text")
    source = question.get("source")

    if not isinstance(question_text, str):
        return False

    if len(question_text.strip()) < 10:
        return False

    if question.get("question_origin") != "PYQ":
        return False

    if question.get("exam") != exam:
        return False

    question_type = question.get("question_type")

    if question_type not in ALLOWED_QUESTION_TYPES:
        return False

    difficulty = question.get("difficulty")

    if difficulty not in ALLOWED_DIFFICULTIES:
        return False

    if not isinstance(source, dict):
        return False

    if not source.get("title"):
        return False

    if not is_valid_url(source.get("url", "")):
        return False

    source_type = source.get("source_type")

    if source_type not in ALLOWED_SOURCE_TYPES:
        return False

    exam_year = question.get("exam_year")

    if exam_year is not None:
        current_year = datetime.now().year

        if (
            not isinstance(exam_year, int)
            or exam_year < 1950
            or exam_year > current_year
        ):
            return False

    options = question.get("options", [])

    if not isinstance(options, list):
        return False

    if question_type in {"MCQ", "MSQ"} and len(options) < 2:
        return False

    return True


def validate_pyq_list(
    questions: list[dict],
    exam: str,
) -> list[dict]:
    if not isinstance(questions, list):
        return []

    valid_questions = []

    for question in questions:
        if validate_pyq(question, exam):
            valid_questions.append(question)

    return valid_questions
