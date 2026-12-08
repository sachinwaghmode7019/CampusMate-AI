import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingState } from './UIPrimitives';

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <LoadingState message="Verifying your campus session..." />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const homeByRole = {
      student: '/student',
      faculty: '/faculty',
      admin: '/admin'
    };
    return <Navigate to={homeByRole[user.role] || '/login'} replace />;
  }

  return children;
}
