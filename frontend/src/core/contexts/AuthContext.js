import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

/**
 * AuthProvider - Enhanced version with improved architecture
 * 
 * IMPROVEMENTS:
 * - Better error handling
 * - Cleaner JWT parsing
 * - Separated concerns (auth vs routing)
 * - More robust token management
 */
export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem('token') || '');
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const localToken = localStorage.getItem('token');
        if (localToken) {
            setToken(localToken);
            const userData = parseJwtToken(localToken);
            setUser(userData);
        }
        setLoading(false);
    }, []);

    /**
     * Parse JWT token to extract user information
     * 
     * IMPROVEMENT: Better error handling and validation
     */
    const parseJwtToken = (token) => {
        try {
            if (!token || typeof token !== 'string') {
                return null;
            }

            const parts = token.split('.');
            if (parts.length !== 3) {
                console.error('Invalid JWT format');
                return null;
            }

            const payload = parts[1];
            const decodedPayload = atob(payload);
            const tokenData = JSON.parse(decodedPayload);
            
            if (tokenData.sub) {
                const userData = JSON.parse(tokenData.sub);
                console.log('JWT parsed successfully:', userData);
                return userData;
            }
            
            return null;
        } catch (error) {
            console.error('Failed to parse JWT:', error);
            return null;
        }
    };

    /**
     * Get redirect URL based on user role
     */
    const getRedirectUrl = (primaryRole) => {
        // Redirect all authenticated users to the home page
        // The home page will show role-specific content and navigation
        return '/home';
    };

    /**
     * Login function with improved error handling
     */
    const login = async ({ username, password }) => {
        try {
            setLoading(true);
            
            // Import the auth service dynamically
            const { loginRequest } = await import('../../features/auth/services/authApi');
            const token = await loginRequest({ username, password });
            
            console.log('Login successful, token received');
            
            // Parse token and extract user information
            const parsedToken = parseJwtToken(token);
            if (parsedToken) {
                setToken(token);
                setUser(parsedToken);
                localStorage.setItem('token', token);
                console.log('User authenticated successfully:', parsedToken);
                
                // Redirect user based on their role
                if (parsedToken?.primaryRole) {
                    const redirectUrl = getRedirectUrl(parsedToken.primaryRole);
                    console.log(`User role: ${parsedToken.primaryRole} → Redirecting to: ${redirectUrl}`);
                    window.location.href = redirectUrl;
                } else {
                    console.warn('Could not determine user role, using default route');
                    window.location.href = '/userdata';
                }
            } else {
                throw new Error('Failed to parse authentication token');
            }
            
            return token;
        } catch (error) {
            console.error('Login failed:', error);
            throw error; // Re-throw for component handling
        } finally {
            setLoading(false);
        }
    };

    /**
     * Signup function with improved error handling
     */
    const signup = async ({ name, surname, username, password, afm, role, onSuccess }) => {
        try {
            setLoading(true);
            
            // Import the auth service dynamically
            const { signupRequest } = await import('../../features/auth/services/authApi');
            const response = await signupRequest({ name, surname, username, password, afm, role });
            
            console.log('Registration successful:', response);
            
            if (onSuccess) {
                onSuccess();
            }
            
            return response;
        } catch (error) {
            console.error('Registration failed:', error);
            throw error; // Re-throw for component handling
        } finally {
            setLoading(false);
        }
    };

    /**
     * Logout function
     */
    const logout = () => {
        setToken('');
        setUser(null);
        localStorage.removeItem('token');
        window.location.href = '/';
    };

    /**
     * Check if user is authenticated
     */
    const isAuthenticated = () => {
        return !!token && !!user;
    };

    /**
     * Check if user has specific role
     */
    const hasRole = (role) => {
        return user?.primaryRole === role;
    };

    const value = {
        token,
        user,
        loading,
        login,
        signup,
        logout,
        isAuthenticated,
        hasRole,
        parseJwtToken
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}; 