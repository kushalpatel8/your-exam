from app.services.ai import get_llm_service
from app.services.practice.practice_prompts import (
    PRACTICE_GENERATION_SYSTEM_PROMPT,
    build_practice_prompt,
)


ALLOWED_TYPES = {"MCQ", "MSQ", "NAT"}
ALLOWED_DIFFICULTIES = {"Easy", "Medium", "Hard"}


class PracticeGenerator:
    async def generate_questions(
        self,
        exam: str,
        subject: str,
        topic: str,
        count: int = 10,
        difficulty: str = "Medium",
        branch: str | None = None,
        provider: str | None = None,
    ) -> list[dict]:

        if exam not in {"UPSC", "GATE", "JEE", "NEET"}:
            raise ValueError("Exam must be UPSC, GATE, JEE, or NEET.")

        if exam == "GATE" and not branch:
            raise ValueError("GATE branch is required.")

        if not subject.strip() or not topic.strip():
            raise ValueError("Subject and topic are required.")

        if not 1 <= count <= 30:
            raise ValueError("Question count must be between 1 and 30.")

        if difficulty not in ALLOWED_DIFFICULTIES:
            raise ValueError("Invalid difficulty.")

        prompt = build_practice_prompt(
            exam=exam,
            subject=subject,
            topic=topic,
            count=count,
            difficulty=difficulty,
            branch=branch,
        )

        try:
            llm = get_llm_service(provider)

            result = await llm.generate_json(
                prompt=prompt,
                system_instruction=PRACTICE_GENERATION_SYSTEM_PROMPT,
            )

        except Exception as exc:
            raise RuntimeError(
                f"Practice question generation failed: {str(exc)}"
            ) from exc

        if not isinstance(result, dict):
            raise ValueError("AI returned an invalid response.")

        questions = result.get("questions", [])

        if not isinstance(questions, list):
            raise ValueError("AI returned an invalid questions list.")

        valid_questions = []

        for question in questions:
            if self._validate_question(question):
                valid_questions.append(question)

        if len(valid_questions) != count:
            raise ValueError(
                f"AI generated {len(valid_questions)} valid questions; "
                f"{count} were requested. Please try again."
            )

        return valid_questions

    @staticmethod
    def _validate_question(question: dict) -> bool:

        if not isinstance(question, dict):
            return False

        text = question.get("question_text")

        if not isinstance(text, str) or len(text.strip()) < 10:
            return False

        question_type = question.get("question_type")

        if question_type not in ALLOWED_TYPES:
            return False

        if question.get("difficulty") not in ALLOWED_DIFFICULTIES:
            return False

        if not isinstance(question.get("explanation"), str):
            return False

        if not question["explanation"].strip():
            return False

        answer = question.get("correct_answer")
        options = question.get("options")

        if not isinstance(options, list):
            return False

        option_ids = []

        for option in options:
            if not isinstance(option, dict):
                return False

            option_id = option.get("id")
            option_text = option.get("text")

            if not isinstance(option_id, str) or not option_id.strip():
                return False

            if not isinstance(option_text, str) or not option_text.strip():
                return False

            option_ids.append(option_id)

        if len(option_ids) != len(set(option_ids)):
            return False

        if question_type == "MCQ":
            if len(options) < 2:
                return False

            if not isinstance(answer, str) or answer not in option_ids:
                return False

        elif question_type == "MSQ":
            if len(options) < 2:
                return False

            if (
                not isinstance(answer, list)
                or not answer
                or not all(
                    isinstance(item, str) and item in option_ids
                    for item in answer
                )
                or len(answer) != len(set(answer))
            ):
                return False

        elif question_type == "NAT":
            if options:
                return False

            if (
                isinstance(answer, bool)
                or not isinstance(answer, (int, float))
            ):
                return False

        marks = question.get("marks")
        negative_marks = question.get("negative_marks", 0)

        if (
            isinstance(marks, bool)
            or not isinstance(marks, (int, float))
            or marks <= 0
        ):
            return False

        if (
            isinstance(negative_marks, bool)
            or not isinstance(negative_marks, (int, float))
            or negative_marks < 0
        ):
            return False

        return True

practice_generator = PracticeGenerator()