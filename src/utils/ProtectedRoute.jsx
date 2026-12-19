import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface px-gutter-lg dark:bg-dark-surface">
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading…
        </p>
      </div>
    );
  }

  return user ? children ?? <Outlet /> : <Navigate to='/signin' replace />;
}
