import { Navigate, Outlet } from 'react-router-dom';
import { ROUTES } from '../constants/routes.js';
import { useAuth } from '../hooks/useAuth.js';

const ProtectedRoute = ({ children }) => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return children || <Outlet />;
};

export default ProtectedRoute;
