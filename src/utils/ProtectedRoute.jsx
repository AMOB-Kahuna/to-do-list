import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function ProtectedRoute({ children }) {
  const { user } = useAuth();

  return user ? children ?? <Outlet /> : <Navigate to='/signin' replace />;
}
