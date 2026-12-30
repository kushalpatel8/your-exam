import { useEffect, useState } from 'react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { searchController } from '../../controllers/searchController';
import { formatDateTime } from '../../utils/formatDate';

const SearchHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    searchController.loadSearchHistory(50).then((res) => {
      if (!active) return;
      if (res.success) {
        setHistory(res.history);
      } else {
        setError(res.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleClear = async () => {
    const res = await searchController.removeSearchHistory();
    if (res.success) {
      setHistory([]);
    } else {
      setError(res.error);
    }
  };

  if (loading) return <Loader label="Loading search history..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search History"
        subtitle="Topics and PYQs you searched recently."
        actions={
          history.length > 0 && (
            <Button variant="danger" size="sm" onClick={handleClear}>
              Clear History
            </Button>
          )
        }
      />

      <ErrorMessage message={error} />

      {history.length === 0 ? (
        <EmptyState
          title="No search history"
          description="Your recent UPSC and GATE topic searches will appear here."
        />
      ) : (
        <div className="space-y-2.5">
          {history.map((item, idx) => (
            <div
              key={`${item.topic}-${idx}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-800/60"
            >
              <div>
                <span className="font-bold">{item.exam}</span>
                {item.branch ? ` (${item.branch})` : ''} · {item.subject || 'All Subjects'} ·{' '}
                <span className="font-medium text-indigo-600 dark:text-indigo-400">
                  {item.topic}
                </span>
              </div>
              <span className="text-xs text-slate-400">{formatDateTime(item.created_at)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchHistory;
