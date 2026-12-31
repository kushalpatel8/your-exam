import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import PageHeader from '../../components/PageHeader';
import { ROUTES } from '../../constants/routes';
import { dashboardController } from '../../controllers/dashboardController';
import { useAuth } from '../../hooks/useAuth';
import { formatRelativeTime } from '../../utils/formatDate';
import { truncateText } from '../../utils/formatText';

const Dashboard = () => {
  const { isSignedIn, clerkUser } = useAuth();
  const [state, setState] = useState({
    loading: true,
    profile: null,
    searchHistory: [],
    bookmarks: [],
    practiceHistory: [],
  });

  useEffect(() => {
    if (!isSignedIn) return;
    let active = true;

    const load = async () => {
      const res = await dashboardController.loadDashboardData({
        historyLimit: 5,
        bookmarkLimit: 5,
        practiceLimit: 5,
      });
      if (!active) return;
      setState({
        loading: false,
        profile: res.profile,
        searchHistory: res.searchHistory,
        bookmarks: res.bookmarks,
        practiceHistory: res.practiceHistory,
      });
    };

    load();
    return () => {
      active = false;
    };
  }, [isSignedIn]);

  if (state.loading) return <Loader label="Loading your prep workspace..." />;

  const displayName =
    state.profile?.full_name || clerkUser?.firstName || 'Aspirant';

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${displayName}`}
        subtitle="Search UPSC & GATE topics, review PYQs, and practice expected questions."
        actions={
          <Link to={ROUTES.SEARCH}>
            <Button>Search Topic / PYQ</Button>
          </Link>
        }
      />

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Recent Searches
          </p>
          <p className="mt-2 text-2xl font-bold">{state.searchHistory.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Saved Bookmarks
          </p>
          <p className="mt-2 text-2xl font-bold">{state.bookmarks.length}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Practice Sessions
          </p>
          <p className="mt-2 text-2xl font-bold">{state.practiceHistory.length}</p>
        </div>
      </div>

      {/* Exam Tracks */}
      <div className="grid gap-4 md:grid-cols-2">
        <Link
          to={ROUTES.UPSC_DASHBOARD}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
            UPSC CSE
          </span>
          <h2 className="mt-3 text-lg font-bold">UPSC Workspace</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore GS subjects, Prelims/Mains PYQs, and expected questions.
          </p>
        </Link>

        <Link
          to={ROUTES.GATE_DASHBOARD}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <span className="rounded-md bg-sky-100 px-2.5 py-1 text-xs font-bold text-sky-800 dark:bg-sky-900/40 dark:text-sky-300">
            GATE
          </span>
          <h2 className="mt-3 text-lg font-bold">GATE Workspace</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Select your engineering branch, review PYQs, and practice NAT/MSQ tests.
          </p>
        </Link>

        <Link
          to={ROUTES.JEE_DASHBOARD}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <span className="rounded-md bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-800 dark:bg-violet-900/40 dark:text-violet-300">
            JEE
          </span>
          <h2 className="mt-3 text-lg font-bold">JEE Workspace</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Physics, Chemistry &amp; Maths PYQs, numericals, and expected questions.
          </p>
        </Link>

        <Link
          to={ROUTES.NEET_DASHBOARD}
          className="rounded-2xl border border-slate-200 bg-white p-6 transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-800/60"
        >
          <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
            NEET UG
          </span>
          <h2 className="mt-3 text-lg font-bold">NEET Workspace</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            NCERT-mapped Biology, Physics &amp; Chemistry PYQs and expected questions.
          </p>
        </Link>
      </div>

      {/* Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">Recent Topic Searches</h3>
            <Link to={ROUTES.SEARCH_HISTORY} className="text-xs font-semibold text-indigo-600">
              View all
            </Link>
          </div>
          {state.searchHistory.length === 0 ? (
            <p className="text-sm text-slate-500">No searches yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {state.searchHistory.map((item, idx) => (
                <li
                  key={`${item.topic}-${idx}`}
                  className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-900/60"
                >
                  <span className="font-medium">
                    {item.exam}: {item.topic}
                  </span>
                  <span className="text-xs text-slate-400">
                    {formatRelativeTime(item.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-800/60">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold">Recent Bookmarks</h3>
            <Link to={ROUTES.BOOKMARKS} className="text-xs font-semibold text-indigo-600">
              View all
            </Link>
          </div>
          {state.bookmarks.length === 0 ? (
            <p className="text-sm text-slate-500">No bookmarks saved yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {state.bookmarks.map((bm) => (
                <li
                  key={bm._id}
                  className="rounded-xl bg-slate-50 px-3 py-2 text-sm dark:bg-slate-900/60"
                >
                  <p className="font-medium">{truncateText(bm.question_text, 90)}</p>
                  <span className="text-xs text-slate-400">
                    {bm.exam} · {bm.topic}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
