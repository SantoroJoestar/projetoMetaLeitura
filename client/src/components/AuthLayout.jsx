import { Outlet } from 'react-router-dom';
import { useApp } from '../contexts/AppContext.jsx';
import { LoadingOverlay } from './LoadingOverlay.jsx';

export function AuthLayout() {
  const { feedback, setFeedback, loading } = useApp();

  return (
    <div className="auth-layout">
      <div className="auth-layout__content">
        {feedback && (
          <div className="feedback" role="status">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback(null)}>
              ×
            </button>
          </div>
        )}

        <Outlet />
      </div>

      {loading && <LoadingOverlay />}
    </div>
  );
}

