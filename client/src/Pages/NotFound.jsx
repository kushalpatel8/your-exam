import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';

const NotFound = () => {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
        404
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">
        Page not found
      </h1>
      <p className="mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        The page you are looking for does not exist or has been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to={ROUTES.HOME}>
          <Button>Go Home</Button>
        </Link>
        <Link to={ROUTES.DASHBOARD}>
          <Button variant="secondary">Open Dashboard</Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
