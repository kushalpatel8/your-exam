from datetime import datetime, timezone
from bson import ObjectId
from app.database.mongodb import get_database
from app.services.practice.practice_generator import practice_generator
from app.services.practice.practice_evaluator import practice_evaluator


class PracticeService:

    COLLECTION_NAME = "practice_sessions"

    @staticmethod
    def _public_question(question: dict) -> dict:
        """Remove answer key and explanation before test submission."""

        return {
            "question_id": question["question_id"],
            "question_text": question["question_text"],
            "question_type": question["question_type"],
            "options": question.get("options", []),
            "difficulty": question["difficulty"],
            "marks": question["marks"],
            "negative_marks": question["negative_marks"],
        }

    async def generate_practice(
        self,
        clerk_user_id: str,
        exam: str,
        subject: str,
        topic: str,
        count: int = 10,
        difficulty: str = "Medium",
        branch: str | None = None,
        provider: str | None = None,
    ) -> dict:

        questions = await practice_generator.generate_questions(
            exam=exam,
            subject=subject,
            topic=topic,
            count=count,
            difficulty=difficulty,
            branch=branch,
            provider=provider,
        )

        now = datetime.now(timezone.utc)

        # Add a unique ID to every question.
        stored_questions = []

        for question in questions:
            stored_questions.append({
                **question,
                "question_id": str(ObjectId()),
            })

        total_marks = sum(
            float(question.get("marks", 1))
            for question in stored_questions
        )

        session_document = {
            "clerk_user_id": clerk_user_id,
            "exam": exam,
            "branch": branch,
            "subject": subject,
            "topic": topic,
            "difficulty": difficulty,
            "questions": stored_questions,
            "answers": [],
            "status": "in_progress",
            "total_questions": len(stored_questions),
            "total_marks": total_marks,
            "score": None,
            "started_at": now,
            "completed_at": None,
            "created_at": now,
        }

        db = get_database()

        result = await db[self.COLLECTION_NAME].insert_one(
            session_document
        )

        return {
            "session_id": str(result.inserted_id),
            "exam": exam,
            "branch": branch,
            "subject": subject,
            "topic": topic,
            "difficulty": difficulty,
            "total_questions": len(stored_questions),
            "total_marks": total_marks,
            "status": "in_progress",
            "started_at": now,
            "questions": [
                self._public_question(question)
                for question in stored_questions
            ],
        }

    async def submit_practice(
        self,
        clerk_user_id: str,
        session_id: str,
        submitted_answers: list[dict],
    ) -> dict:

        if not ObjectId.is_valid(session_id):
            raise ValueError("Invalid practice session ID.")

        db = get_database()
        collection = db[self.COLLECTION_NAME]

        session = await collection.find_one({
            "_id": ObjectId(session_id),
            "clerk_user_id": clerk_user_id,
        })

        if not session:
            raise ValueError("Practice session not found.")

        if session.get("status") != "in_progress":
            raise ValueError("This practice session is already submitted.")

        questions = session.get("questions", [])

        question_ids = {
            question["question_id"]
            for question in questions
        }

        answers_map = {}

        for item in submitted_answers:
            question_id = item.get("question_id")

            if question_id not in question_ids:
                raise ValueError(
                    f"Invalid question ID: {question_id}"
                )

            if question_id in answers_map:
                raise ValueError(
                    f"Duplicate answer for question: {question_id}"
                )

            answers_map[question_id] = item.get("answer")

        # Evaluate all questions, including unanswered questions.
        evaluation = practice_evaluator.evaluate_test(
            questions=questions,
            submitted_answers=answers_map,
        )

        now = datetime.now(timezone.utc)

        duration_seconds = max(
            0,
            int((now - session["started_at"]).total_seconds()),
        )

        # Save submitted answers and final results.
        update_result = await collection.update_one(
            {
                "_id": ObjectId(session_id),
                "clerk_user_id": clerk_user_id,
                "status": "in_progress",
            },
            {
                "$set": {
                    "answers": [
                        {
                            "question_id": question_id,
                            "answer": answer,
                        }
                        for question_id, answer in answers_map.items()
                    ],
                    "status": "completed",
                    "completed_at": now,
                    "duration_seconds": duration_seconds,
                    "score": evaluation["score"],
                    "accuracy": evaluation["accuracy"],
                    "correct_count": evaluation["correct_count"],
                    "attempted_count": evaluation["attempted_count"],
                    "unanswered_count": evaluation["unanswered_count"],
                    "results": evaluation["results"],
                }
            },
        )

        if update_result.modified_count != 1:
            raise ValueError(
                "Practice session could not be submitted. "
                "It may already have been completed."
            )

        return {
            "session_id": session_id,
            "exam": session["exam"],
            "subject": session["subject"],
            "topic": session["topic"],
            "status": "completed",
            "score": evaluation["score"],
            "total_marks": evaluation["total_marks"],
            "correct_count": evaluation["correct_count"],
            "attempted_count": evaluation["attempted_count"],
            "unanswered_count": evaluation["unanswered_count"],
            "accuracy": evaluation["accuracy"],
            "duration_seconds": duration_seconds,
            "results": evaluation["results"],
        }

    async def get_practice_history(
        self,
        clerk_user_id: str,
        limit: int = 20,
    ) -> list[dict]:

        if not 1 <= limit <= 100:
            raise ValueError("Limit must be between 1 and 100.")

        db = get_database()

        cursor = (
            db[self.COLLECTION_NAME]
            .find(
                {
                    "clerk_user_id": clerk_user_id,
                },
                {
                    "questions.correct_answer": 0,
                    "questions.explanation": 0,
                    "answers": 0,
                    "results": 0,
                },
            )
            .sort("started_at", -1)
            .limit(limit)
        )

        history = []

        async for session in cursor:
            history.append({
                "session_id": str(session["_id"]),
                "exam": session.get("exam"),
                "branch": session.get("branch"),
                "subject": session.get("subject"),
                "topic": session.get("topic"),
                "difficulty": session.get("difficulty"),
                "total_questions": session.get("total_questions"),
                "total_marks": session.get("total_marks"),
                "score": session.get("score"),
                "accuracy": session.get("accuracy"),
                "status": session.get("status"),
                "started_at": session.get("started_at"),
                "completed_at": session.get("completed_at"),
                "duration_seconds": session.get("duration_seconds"),
            })

        return history

    async def get_practice_session(
        self,
        clerk_user_id: str,
        session_id: str,
    ) -> dict:

        if not ObjectId.is_valid(session_id):
            raise ValueError("Invalid practice session ID.")

        db = get_database()

        session = await db[self.COLLECTION_NAME].find_one({
            "_id": ObjectId(session_id),
            "clerk_user_id": clerk_user_id,
        })

        if not session:
            raise ValueError("Practice session not found.")

        response = {
            "session_id": str(session["_id"]),
            "exam": session.get("exam"),
            "branch": session.get("branch"),
            "subject": session.get("subject"),
            "topic": session.get("topic"),
            "status": session.get("status"),
            "total_questions": session.get("total_questions"),
            "total_marks": session.get("total_marks"),
            "started_at": session.get("started_at"),
        }

        if session.get("status") == "completed":
            response.update({
                "score": session.get("score"),
                "accuracy": session.get("accuracy"),
                "results": session.get("results", []),
                "completed_at": session.get("completed_at"),
                "duration_seconds": session.get("duration_seconds"),
            })

            return response

        response["questions"] = [
            self._public_question(question)
            for question in session.get("questions", [])
        ]

        return response


practice_service = PracticeService()
