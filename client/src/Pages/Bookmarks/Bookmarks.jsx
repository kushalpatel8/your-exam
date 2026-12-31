import { useEffect, useState } from 'react';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import ErrorMessage from '../../components/common/ErrorMessage';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import PageHeader from '../../components/PageHeader';
import { bookmarkController } from '../../controllers/bookmarkController';
import { usePagination } from '../../hooks/usePagination';
import { formatDate } from '../../utils/formatDate';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [filterExam, setFilterExam] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    bookmarkController.listBookmarks(100).then((res) => {
      if (!active) return;
      if (res.success) {
        setBookmarks(res.bookmarks);
      } else {
        setError(res.error);
      }
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const filtered =
    filterExam === 'ALL'
      ? bookmarks
      : bookmarks.filter((b) => b.exam === filterExam);

  const pagination = usePagination(filtered, { pageSize: 10 });

  const handleDelete = async (id) => {
    const res = await bookmarkController.removeBookmark(id);
    if (res.success) {
      setBookmarks((prev) => prev.filter((b) => b._id !== id));
    } else {
      setError(res.error);
    }
  };

  if (loading) return <Loader label="Loading bookmarks..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bookmarked Questions"
        subtitle="Saved UPSC & GATE PYQs and expected questions for fast revision."
        actions={
          <div className="flex gap-2">
            {['ALL', 'UPSC', 'GATE', 'JEE', 'NEET'].map((ex) => (
              <Button
                key={ex}
                size="sm"
                variant={filterExam === ex ? 'primary' : 'secondary'}
                onClick={() => {
                  setFilterExam(ex);
                  pagination.resetPage();
                }}
              >
                {ex}
              </Button>
            ))}
          </div>
        }
      />

      <ErrorMessage message={error} />

      {filtered.length === 0 ? (
        <EmptyState
          title="No bookmarks found"
          description="Save PYQs or expected questions while searching to build your revision deck."
        />
      ) : (
        <div className="space-y-3">
          {pagination.paginatedItems.map((bm) => (
            <div
              key={bm._id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  <strong>{bm.exam}</strong> · {bm.subject} · {bm.topic} ({bm.question_origin})
                </span>
                <div className="flex items-center gap-3">
                  <span>{formatDate(bm.created_at)}</span>
                  <button
                    type="button"
                    onClick={() => handleDelete(bm._id)}
                    className="font-semibold text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <p className="text-sm leading-relaxed">{bm.question_text}</p>
            </div>
          ))}

          <Pagination
            currentPage={pagination.currentPage}
            totalPages={pagination.totalPages}
            hasPrevPage={pagination.hasPrevPage}
            hasNextPage={pagination.hasNextPage}
            onPrev={pagination.prevPage}
            onNext={pagination.nextPage}
          />
        </div>
      )}
    </div>
  );
};

export default Bookmarks;
