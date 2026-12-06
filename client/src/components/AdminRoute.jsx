import { Navigate, useLocation } from 'react-router-dom';
import { getRole, getToken } from '../auth.js';

export default function AdminRoute({ children }) {
  const location = useLocation();
  if (!getToken()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  if (getRole() !== 'LIBRARIAN') {
    return <Navigate to="/" replace />;
  }
  return children;
}
