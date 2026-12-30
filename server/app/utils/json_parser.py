import json
import re


_CODE_FENCE_RE = re.compile(r"^```(?:json)?\s*|\s*```$", re.IGNORECASE)


def extract_json_from_text(raw_text: str) -> dict | list:
    """
    Parse JSON from an LLM response, stripping optional markdown code fences.
    """
    if not raw_text or not raw_text.strip():
        raise ValueError("Empty response text cannot be parsed as JSON.")

    cleaned = _CODE_FENCE_RE.sub("", raw_text.strip()).strip()
    try:
        parsed = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise ValueError(f"Invalid JSON payload: {exc}") from exc

    if not isinstance(parsed, (dict, list)):
        raise ValueError("Parsed JSON must be an object or array.")
    return parsed
