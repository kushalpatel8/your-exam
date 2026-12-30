import { useEffect, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { bookmarkController } from '../../controllers/bookmarkController';

const GATERevision = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    bookmarkController.listBookmarks(50).then((res) => {
      if (!active) return;
      const gateOnly = (res.bookmarks || []).filter((b) => b.exam === 'GATE');
      setItems(gateOnly);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <Loader label="Loading GATE revision list..." />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="GATE Quick Revision"
        subtitle="Your bookmarked GATE PYQs and expected questions."
      />

      {items.length === 0 ? (
        <EmptyState
          title="No GATE bookmarks yet"
          description="Bookmark GATE PYQs or expected questions while searching to revise them here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-800/60"
            >
              <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                {item.subject} · {item.topic} ({item.question_origin})
              </span>
              <p className="mt-1.5 text-sm">{item.question_text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GATERevision;
