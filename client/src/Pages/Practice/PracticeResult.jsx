import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Button from '../../components/common/Button';
import ErrorMessage from '../../components/common/ErrorMessage';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { practiceController } from '../../controllers/practiceController';
import { formatDuration } from '../../utils/formatDate';

const PracticeResult = () => {
  const [params] = useSearchParams();
  const sessionId = params.get('sessionId');
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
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

  if (loading) return <Loader label="Loading results..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice Result"
        subtitle={session ? `${session.exam} · ${session.topic}` : ''}
        actions={
          <Link to={ROUTES.PRACTICE_SETUP}>
            <Button>Practice Again</Button>
          </Link>
        }
      />

      <ErrorMessage message={!sessionId ? 'No session ID provided.' : error} />

      {session && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs font-semibold uppercase text-slate-500">Score</p>
              <p className="mt-1 text-2xl font-bold">
                {session.score ?? 0} / {session.total_marks ?? 0}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs font-semibold uppercase text-slate-500">Accuracy</p>
              <p className="mt-1 text-2xl font-bold">{session.accuracy ?? 0}%</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs font-semibold uppercase text-slate-500">Duration</p>
              <p className="mt-1 text-2xl font-bold">
                {formatDuration(session.duration_seconds)}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {(session.results || []).map((item, idx) => (
              <div
                key={item.question_id || idx}
                className="rounded-2xl border border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold">Question {idx + 1}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.is_correct
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.is_correct ? 'Correct' : 'Incorrect'}
                  </span>
                </div>
                {item.explanation && (
                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                    {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default PracticeResult;
