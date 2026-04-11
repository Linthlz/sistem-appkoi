import { Navigate, useLocation } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { Loader } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, authChecked, currentUser } = useAppContext();
  const location = useLocation();

  // Tunggu sampai auth check selesai sebelum redirect
  // Ini mencegah redirect ke login saat app baru mount dan masih fetching user
  if (!authChecked) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
        <Loader className="animate-spin h-10 w-10 text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && currentUser?.role && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;