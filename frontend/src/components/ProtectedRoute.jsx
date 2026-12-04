import { Navigate, Outlet } from 'react-router-dom';
import { isAuthenticated, getStoredUser } from '../services/api';

const ProtectedRoute = ({ allowedRoles }) => {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  const user = getStoredUser();
  if (user && allowedRoles && !allowedRoles.includes(user.role)) {
    // Role not authorized, redirect to appropriate dashboard
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
