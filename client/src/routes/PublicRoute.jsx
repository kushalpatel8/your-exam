import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants/routes.js';
import { useAuth } from '../hooks/useAuth.js';

const PublicRoute = ({ children, redirectAuthenticated = false }) => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (redirectAuthenticated && isSignedIn) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return children || <Outlet />;
};

export default PublicRoute;
