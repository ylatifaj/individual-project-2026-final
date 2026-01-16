import { publicRequest } from '../../../core/api/client';

/**
 * Authentication API Service
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Feature-specific API organization
 * - Better error handling
 * - Consistent request/response patterns
 * - Separated from general API concerns
 */

/**
 * Login request
 * @param {Object} credentials - User credentials
 * @param {string} credentials.username - Username
 * @param {string} credentials.password - Password
 * @returns {Promise<string>} JWT token
 */
export async function loginRequest({ username, password }) {
  if (!username?.trim() || !password?.trim()) {
    throw new Error('Username and password are required');
  }

  try {
    const token = await publicRequest('/generateToken', {
      method: 'POST',
      body: { 
        username: username.trim(), 
        password: password.trim() 
      },
      skipAuthRedirect: true
    });

    if (!token || typeof token !== 'string') {
      throw new Error('Invalid response from server');
    }

    return token;
  } catch (error) {
    console.error('Login request failed:', error);
    
    const status = error.status;
    const serverMessage = (error.message || '').trim();

    // Prefer the backend message when present
    if (serverMessage) {
      throw new Error(serverMessage);
    }

    // Fallbacks by status
    if (status == null) {
      throw new Error('Login failed. Please try again.');
    }
    if (status === 401 || status === 403) {
      throw new Error('Invalid username or password.');
    }
    if (status === 404) {
      throw new Error('Username not found.');
    }
    if (status === 400) {
      throw new Error('Invalid request. Please check your input.');
    }
    if (status >= 500) {
      throw new Error('Server error. Please try again later.');
    }
    
    throw new Error('Login failed. Please try again.');
  }
}

/**
 * Handle user signup/registration
 * @param {Object} userData - User registration data
 * @param {string} userData.name - User's first name
 * @param {string} userData.surname - User's last name  
 * @param {string} userData.username - User's username for login
 * @param {string} userData.password - User's password
 * @param {string} userData.afm - User's tax identification number
 * @param {string} userData.role - User's role (CONTROLLER or SUBJECT)
 * @param {Function} userData.onSuccess - Success callback function
 * @returns {Promise<Object>} Registration response
 */
export const signupRequest = async (userData) => {
  try {
    const { onSuccess, ...registrationData } = userData;
    
    // Validate required fields
    const requiredFields = ['name', 'surname', 'username', 'password', 'afm', 'role'];
    const missingFields = requiredFields.filter(field => !registrationData[field]);
    
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Validate AFM format (numbers only)
    if (!/^\d+$/.test(registrationData.afm)) {
      throw new Error('AFM must contain only numbers');
    }

    // Validate role
    if (!['CONTROLLER', 'SUBJECT'].includes(registrationData.role)) {
      throw new Error('Invalid role. Must be CONTROLLER or SUBJECT');
    }

    const response = await publicRequest('/users', {
      method: 'POST',
      body: { 
        name: registrationData.name.trim(), 
        surname: registrationData.surname.trim(), 
        username: registrationData.username.trim(),
        password: registrationData.password.trim(),
        afm: registrationData.afm.trim(),
        role: registrationData.role.trim()
      }
    });
    
    // Call success callback if provided
    if (onSuccess) {
      onSuccess(response);
    }
    
    return response;
  } catch (error) {
    console.error('Signup failed:', error);
    
    // Provide user-friendly error messages
    if (error.status === 409) {
      const err = new Error('Username already exists. Please choose a different username.');
      err.status = 409;
      throw err;
    } else if (error.status === 400) {
      const err = new Error(error.response?.message || 'Please check your information and try again');
      err.status = 400;
      throw err;
    } else if (error.message.includes('AFM') || error.message.includes('role') || error.message.includes('Password')) {
      throw new Error(error.message);
    } else {
      const err = new Error('Failed to create account. Please try again later.');
      err.status = error.status;
      throw err;
    }
  }
};

/**
 * Validate JWT token format (client-side validation only)
 * @param {string} token - JWT token to validate
 * @returns {boolean} True if token format is valid
 */
export function validateTokenFormat(token) {
  if (!token || typeof token !== 'string') {
    return false;
  }

  const parts = token.split('.');
  return parts.length === 3;
}

/**
 * Check if token is expired (client-side check only)
 * @param {string} token - JWT token to check
 * @returns {boolean} True if token appears to be expired
 */
export function isTokenExpired(token) {
  try {
    if (!validateTokenFormat(token)) {
      return true;
    }

    const payload = JSON.parse(atob(token.split('.')[1]));
    const now = Math.floor(Date.now() / 1000);
    
    return payload.exp ? payload.exp < now : false;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true; // Assume expired if we can't parse
  }
} 