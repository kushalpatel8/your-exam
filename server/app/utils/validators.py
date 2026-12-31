from bson import ObjectId
from bson.errors import InvalidId

ALLOWED_EXAMS = {"UPSC", "GATE", "JEE", "NEET"}
ALLOWED_GATE_BRANCHES = {
    "CSE", "ECE", "ME", "CE",
    "EE", "IN", "CH", "BT",
    "MT", "XE", "XL", "AR", "AG",
}


def clean_text(value: str | None) -> str:
    """Trim surrounding whitespace and collapse internal spaces."""
    if not value:
        return ""
    return " ".join(value.strip().split())


def normalize_exam(exam: str) -> str:
    """Validate and normalize an exam name to UPSC, GATE, JEE, or NEET."""
    normalized = clean_text(exam).upper()
    if normalized not in ALLOWED_EXAMS:
        raise ValueError("Exam must be UPSC, GATE, JEE, or NEET.")
    return normalized


def normalize_branch(exam: str, branch: str | None) -> str | None:
    """Validate and normalize GATE branch; returns None for non-GATE exams."""
    normalized_exam = normalize_exam(exam)
    if normalized_exam != "GATE":
        return None

    normalized_branch = clean_text(branch).upper()
    if not normalized_branch:
        raise ValueError("GATE branch is required.")
    if normalized_branch not in ALLOWED_GATE_BRANCHES:
        raise ValueError(f"Invalid GATE branch: {normalized_branch}")
    return normalized_branch


def validate_object_id(value: str, label: str = "ID") -> ObjectId:
    """Parse a MongoDB ObjectId string or raise ValueError."""
    try:
        return ObjectId(value)
    except (InvalidId, TypeError) as exc:
        raise ValueError(f"Invalid {label}.") from exc
