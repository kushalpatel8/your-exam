import { Link, NavLink } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

const SIDEBAR_LINKS = [
  { label: 'Dashboard', to: ROUTES.DASHBOARD },
  { label: 'Topic & PYQ Search', to: ROUTES.SEARCH },
  { label: 'UPSC CSE', to: ROUTES.UPSC },
  { label: 'GATE', to: ROUTES.GATE },
  { label: 'JEE', to: ROUTES.JEE_DASHBOARD },
  { label: 'NEET UG', to: ROUTES.NEET_DASHBOARD },
  { label: 'AI Tutor', to: ROUTES.AI },
  { label: 'Practice Tests', to: ROUTES.PRACTICE },
  { label: 'Bookmarks', to: ROUTES.BOOKMARKS },
  { label: 'Profile', to: ROUTES.PROFILE },
];

const Sidebar = ({ open, onClose }) => {
  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white/95 backdrop-blur-md transition-transform duration-200 lg:static lg:translate-x-0 dark:border-slate-800/80 dark:bg-slate-950/90 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5 dark:border-slate-800">
          <Link to={ROUTES.HOME} onClick={onClose} className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              YourExam
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden dark:text-slate-400 dark:hover:bg-slate-800"
          >
            ✕
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {SIDEBAR_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'border-indigo-500/30 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                    : 'border-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-200 p-4 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          UPSC &amp; GATE PYQ Explorer
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
