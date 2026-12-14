// ProtectedRoute.jsx
// Wrap any page that needs login. Not logged in -> go to /login.
// NOTE: this only protects the UI. The REAL protection is on the
// backend (requireAuth), because anyone can call the API directly.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="boot" role="status" aria-label="Loading"><span className="boot-dot" /></div>;

  if (!user) {
    // Remember where they wanted to go, so we can send them back after login
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return children;
}
