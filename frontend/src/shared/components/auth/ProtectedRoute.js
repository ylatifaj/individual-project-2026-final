import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStatus } from '../../../features/auth/hooks/useAuth';
import { LoadingSpinner } from '../ui/LoadingSpinner';

/**
 * ProtectedRoute component enforces role-based access control
 * 
 * @param {Object} props
 * @param {React.Component} props.children - Component to render if authorized
 * @param {string} props.requiredRole - Required role (CONTROLLER or SUBJECT)
 * @param {string} props.redirectTo - Where to redirect if unauthorized (default: /home)
 */
export function ProtectedRoute({ children, requiredRole, redirectTo = '/home' }) {
  const { isAuthenticated, user, loading } = useAuthStatus();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <LoadingSpinner 
        size="xl" 
        showMessage={true} 
        message="Verifying access..." 
        centered={true}
      />
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Check role requirement
  if (requiredRole) {
    const userRole = user.primaryRole || user.role;
    
    if (userRole !== requiredRole) {
      console.warn(`Access denied: User role '${userRole}' does not match required role '${requiredRole}'`);
      return <Navigate to={redirectTo} replace />;
    }
  }

  // User is authenticated and authorized
  return children;
}

/**
 * Specific protected route components for each role
 */
export function RequireController({ children }) {
  return (
    <ProtectedRoute requiredRole="CONTROLLER" redirectTo="/home">
      {children}
    </ProtectedRoute>
  );
}

export function RequireSubject({ children }) {
  return (
    <ProtectedRoute requiredRole="SUBJECT" redirectTo="/home">
      {children}
    </ProtectedRoute>
  );
}

/**
 * General protected route (any authenticated user)
 */
export function RequireAuth({ children }) {
  return (
    <ProtectedRoute>
      {children}
    </ProtectedRoute>
  );
} 

/**
 * Public-only route (redirects authenticated users away)
 */
export function PublicOnlyRoute({ children, redirectTo = '/home' }) {
  const { isAuthenticated, loading } = useAuthStatus();
  const location = useLocation();

  if (loading) {
    return (
      <LoadingSpinner
        size="xl"
        showMessage={true}
        message="Verifying access..."
        centered={true}
      />
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />;
  }

  return children;
}