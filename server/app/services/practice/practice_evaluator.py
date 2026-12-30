class PracticeEvaluator:

    @staticmethod
    def normalize_answer(answer):
        if isinstance(answer, list):
            return sorted(str(item).strip().upper() for item in answer)

        if isinstance(answer, str):
            return answer.strip().upper()

        return answer

    @staticmethod
    def evaluate_question(
        question: dict,
        submitted_answer,
        tolerance: float = 1e-6,
    ) -> dict:

        correct_answer = question["correct_answer"]
        question_type = question["question_type"]

        marks = float(question.get("marks", 1))
        negative_marks = float(question.get("negative_marks", 0))

        if submitted_answer is None:
            return {
                "is_correct": False,
                "marks_obtained": 0.0,
                "status": "unanswered",
            }

        is_correct = False

        if question_type == "MCQ":
            is_correct = (
                PracticeEvaluator.normalize_answer(submitted_answer)
                == PracticeEvaluator.normalize_answer(correct_answer)
            )

        elif question_type == "MSQ":
            if isinstance(submitted_answer, list):
                is_correct = (
                    PracticeEvaluator.normalize_answer(submitted_answer)
                    == PracticeEvaluator.normalize_answer(correct_answer)
                )

        elif question_type == "NAT":
            if (
                isinstance(submitted_answer, (int, float))
                and not isinstance(submitted_answer, bool)
            ):
                is_correct = (
                    abs(float(submitted_answer) - float(correct_answer))
                    <= tolerance
                )

        return {
            "is_correct": is_correct,
            "marks_obtained": marks if is_correct else -negative_marks,
            "status": "correct" if is_correct else "incorrect",
        }

    @classmethod
    def evaluate_test(
        cls,
        questions: list[dict],
        submitted_answers: dict,
    ) -> dict:

        results = []
        total_marks = 0.0
        score = 0.0
        correct_count = 0
        attempted_count = 0

        for question in questions:
            question_id = question["question_id"]

            answer = submitted_answers.get(question_id)

            evaluation = cls.evaluate_question(
                question=question,
                submitted_answer=answer,
            )

            if answer is not None:
                attempted_count += 1

            if evaluation["is_correct"]:
                correct_count += 1

            score += evaluation["marks_obtained"]
            total_marks += float(question.get("marks", 1))

            results.append({
                "question_id": question_id,
                "submitted_answer": answer,
                "correct_answer": question["correct_answer"],
                "explanation": question.get("explanation"),
                "is_correct": evaluation["is_correct"],
                "marks_obtained": evaluation["marks_obtained"],
                "status": evaluation["status"],
            })

        accuracy = (
            (correct_count / attempted_count) * 100
            if attempted_count
            else 0.0
        )

        return {
            "score": round(score, 2),
            "total_marks": round(total_marks, 2),
            "correct_count": correct_count,
            "attempted_count": attempted_count,
            "unanswered_count": len(questions) - attempted_count,
            "accuracy": round(accuracy, 2),
            "results": results,
        }


practice_evaluator = PracticeEvaluator()
