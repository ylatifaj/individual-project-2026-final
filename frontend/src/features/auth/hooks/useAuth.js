import { useContext } from 'react';
import { AuthContext } from '../../../core/contexts/AuthContext';

/**
 * Custom hook for authentication
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Centralized auth logic
 * - Better error handling
 * - Reusable across components
 * - Type-safe access to auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

/**
 * Hook for checking authentication status
 */
export function useAuthStatus() {
  const { isAuthenticated, user, loading } = useAuth();
  
  return {
    isAuthenticated: isAuthenticated(),
    user,
    loading,
    isController: user?.primaryRole === 'CONTROLLER',
    isSubject: user?.primaryRole === 'SUBJECT'
  };
}

/**
 * Hook for role-based access control
 */
export function useRole() {
  const { user, hasRole } = useAuth();
  
  return {
    role: user?.primaryRole,
    isController: hasRole('CONTROLLER'),
    isSubject: hasRole('SUBJECT'),
    checkRole: (role) => hasRole(role)
  };
}

/**
 * Auth actions hook - provides authentication functions
 * 
 * Note: Using the AuthContext's built-in login/signup functions
 * for consistency and to avoid duplicating authentication logic
 */
export function useAuthActions() {
  const { login, signup, logout } = useAuth();

  return {
    login,
    signup,
    logout
  };
} 