import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { practiceController } from '../../controllers/practiceController';

const PracticeTest = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = params.get('sessionId');
  const [session, setSession] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    practiceController.loadPracticeSession(sessionId).then((res) => {
      if (!active) return;
      if (res.success) {
        setSession(res.session);
      } else {
        setError(res.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [sessionId]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    const formatted = Object.entries(answers).map(([question_id, answer]) => ({
      question_id,
      answer,
    }));
    const res = await practiceController.submitPracticeAnswers(sessionId, formatted);
    setSubmitting(false);

    if (res.success) {
      navigate(`${ROUTES.PRACTICE_RESULT}?sessionId=${sessionId}`);
    } else {
      setError(res.error);
    }
  };

  if (loading) return <Loader label="Loading practice questions..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={session ? `${session.exam} · ${session.topic}` : 'Practice Test'}
        subtitle={
          session ? `${session.total_questions} Questions · ${session.total_marks} Marks` : ''
        }
      />

      <ErrorMessage message={!sessionId ? 'No practice session ID provided.' : error} />

      <div className="space-y-4">
        {(session?.questions || []).map((q, idx) => (
          <div
            key={q.question_id}
            className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60"
          >
            <p className="font-semibold">
              Q{idx + 1}. {q.question_text}
            </p>
            <div className="mt-3 space-y-2">
              {(q.options || []).map((opt, oIdx) => {
                const selected = answers[q.question_id] === opt;
                return (
                  <label
                    key={oIdx}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-sm ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-950/30'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.question_id}
                      checked={selected}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [q.question_id]: opt }))
                      }
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {session?.questions?.length > 0 && (
        <div className="flex justify-end">
          <Button onClick={handleSubmit} loading={submitting}>
            Submit Practice Test
          </Button>
        </div>
      )}
    </div>
  );
};

export default PracticeTest;
