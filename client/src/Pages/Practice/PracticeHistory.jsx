import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { practiceController } from '../../controllers/practiceController';
import { formatDateTime } from '../../utils/formatDate';

const PracticeHistory = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    practiceController.loadPracticeHistory(25).then((res) => {
      if (!active) return;
      if (res.success) {
        setSessions(res.sessions);
      } else {
        setError(res.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading practice history..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice History"
        subtitle="Review all your previous UPSC & GATE practice tests."
      />

      <ErrorMessage message={error} />

      {sessions.length === 0 ? (
        <EmptyState
          title="No practice sessions yet"
          description="Start a practice test to see your scores and accuracy history here."
        />
      ) : (
        <div className="space-y-3">
          {sessions.map((s) => (
            <Link
              key={s.session_id}
              to={
                s.status === 'completed'
                  ? `${ROUTES.PRACTICE_RESULT}?sessionId=${s.session_id}`
                  : `${ROUTES.PRACTICE_TEST}?sessionId=${s.session_id}`
              }
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-sm dark:border-slate-800 dark:bg-slate-800/60"
            >
              <div>
                <p className="font-bold">
                  {s.exam} · {s.subject} ({s.topic})
                </p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(s.started_at)} · {s.total_questions} Questions
                </p>
              </div>
              <div className="text-right text-sm font-semibold">
                {s.status === 'completed'
                  ? `${s.score ?? 0}/${s.total_marks ?? 0} (${s.accuracy ?? 0}%)`
                  : 'In Progress →'}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default PracticeHistory;
