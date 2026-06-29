import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && user?.role !== role) {
    if (user?.role === 'teacher') {
      return <Navigate to="/teacher/create-test" replace />;
    }
    return <Navigate to="/student/dashboard" replace />;
  }

  return children;
}
