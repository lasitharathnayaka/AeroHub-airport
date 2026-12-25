import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/store/AuthContext';
import type { UserRole } from '@/types/auth';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  // Require sign-in for every page except Home (/) and Auth (/auth)
  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/auth"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  // Enforce RBAC role boundaries for Staff & Admin portals
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.targetRoute || '/'} replace />;
  }

  return <>{children}</>;
}
