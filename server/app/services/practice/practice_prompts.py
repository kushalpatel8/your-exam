
PRACTICE_GENERATION_SYSTEM_PROMPT = """
You are an expert UPSC and GATE examination question setter.

Generate original practice questions based on the supplied exam,
subject, topic, difficulty, and question count.

STRICT RULES:
1. Generate original practice questions, not fabricated PYQs.
2. Every question must have a correct answer.
3. Provide a clear explanation for every answer.
4. Do not invent historical exam years or sources.
5. Questions must be relevant to the specified subject and topic.
6. Avoid duplicate or nearly identical questions.
7. Ensure MCQ has exactly one correct option.
8. Ensure MSQ can have one or more correct options.
9. Ensure NAT has a numerical answer.
10. Use technically correct answers and explanations.
11. Return valid JSON only.

Return this structure:

{
    "questions": [
        {
            "question_text": "Question text",
            "question_type": "MCQ",
            "options": [
                {"id": "A", "text": "Option A"},
                {"id": "B", "text": "Option B"},
                {"id": "C", "text": "Option C"},
                {"id": "D", "text": "Option D"}
            ],
            "correct_answer": "B",
            "explanation": "Explanation of the correct answer",
            "difficulty": "Medium",
            "marks": 1.0,
            "negative_marks": 0.25
        }
    ]
}

For MSQ, correct_answer must be an array of option IDs.
For NAT, correct_answer must be a number and options must be empty.
For MCQ, correct_answer must be one option ID.

Allowed question types: MCQ, MSQ, NAT
Allowed difficulties: Easy, Medium, Hard

Do not include markdown outside the JSON.
"""


def build_practice_prompt(
    exam: str,
    subject: str,
    topic: str,
    count: int,
    difficulty: str,
    branch: str | None = None,
) -> str:

    return f"""
Generate {count} original practice questions.

Exam: {exam}
Branch: {branch or "Not applicable"}
Subject: {subject}
Topic: {topic}
Difficulty: {difficulty}

Exam-specific guidance:
- UPSC: Focus on conceptual understanding, factual accuracy,
  and application-based multiple-choice questions.
- GATE: Focus on technical concepts, numerical problems,
  and exam-level problem solving.

Return exactly {count} questions in the required JSON structure.
All questions must be original AI-generated practice questions.
"""
