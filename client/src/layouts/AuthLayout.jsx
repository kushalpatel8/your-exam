import { Link, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants/routes.js';

const AuthLayout = ({ children, subtitle = 'UPSC & GATE PYQ & Expected Questions' }) => {
  return (
    <div className="app-ambient-bg min-h-screen flex flex-col text-slate-900 dark:text-slate-100">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Link to={ROUTES.HOME} className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/20 transition-transform group-hover:scale-105">
            <svg
              className="h-5 w-5"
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
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
              YourExam
            </span>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          </div>
        </Link>

        <Link
          to={ROUTES.HOME}
          className="text-sm font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-300 dark:hover:text-indigo-400"
        >
          ← Back to Home
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        {children || <Outlet />}
      </main>
    </div>
  );
};

export default AuthLayout;
