import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';
import { LoadingOverlay } from './LoadingOverlay.jsx';

export function ProtectedRoute() {
  const { isAuthenticated, isInitializing, loading } = useApp();

  if (isInitializing) {
    return <div className="loading-screen">Carregando...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <>
      {loading && <LoadingOverlay />}
      <Outlet />
    </>
  );
}


