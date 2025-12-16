import React, { useState } from 'react';
import { 
  VStack, 
  Button,
  Text,
  HStack,
  Icon
} from '@chakra-ui/react';
import { FiLogIn } from 'react-icons/fi';
import { useAuthActions } from '../hooks/useAuth';
import { useApiRequest } from '../../../shared/hooks/useApiRequest';
import { ErrorAlert } from '../../../shared/components/ui/ErrorDisplay';
import { FormField } from '../../../shared/components/ui/FormField';
import { ButtonLoadingSpinner } from '../../../shared/components/ui/LoadingSpinner';

/**
 * Login Tab Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Focused on login functionality only
 * - Better form validation and error handling
 * - Using shared components for consistency
 * - Clean state management with hooks
 */
export function LoginTab({ onClose }) {
  const { login } = useAuthActions();
  const { loading, error, execute } = useApiRequest();
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const handleInputChange = (field) => (e) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    }
    if (!formData.password.trim()) {
      errors.password = 'Password is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await execute(login, {
        username: formData.username.trim(),
        password: formData.password.trim()
      });
      // Navigation is handled by the auth context
      onClose();
    } catch (error) {
      // Error is handled by the useApiRequest hook
      console.error('Login failed:', error);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !loading) {
      handleSubmit();
    }
  };

  const isFormValid = formData.username.trim() && formData.password.trim();

  return (
    <VStack spacing={5} align="stretch">
      {/* Welcome Message */}
      <Text 
        textAlign="center" 
        color="gray.600" 
        fontSize="sm"
        fontFamily="'Roboto', sans-serif"
      >
        Sign in to access your DataVault account
      </Text>

      {/* Error Display */}
      {error && (
        <ErrorAlert
          message={error}
          status="error"
          variant="left-accent"
        />
      )}

      {/* Login Form */}
      <VStack spacing={4}>
        <FormField
          label="Username"
          placeholder="Enter your username"
          value={formData.username}
          onChange={handleInputChange('username')}
          error={formErrors.username}
          isRequired
          isDisabled={loading}
          onKeyPress={handleKeyPress}
        />
        
        <FormField
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleInputChange('password')}
          error={formErrors.password}
          isRequired
          isDisabled={loading}
          onKeyPress={handleKeyPress}
        />
      </VStack>

      {/* Submit Button */}
      <Button
        colorScheme="blue"
        size="lg"
        onClick={handleSubmit}
        isDisabled={!isFormValid || loading}
        fontFamily="'Roboto', sans-serif"
        leftIcon={loading ? undefined : <Icon as={FiLogIn} />}
        _hover={{
          transform: !loading ? "translateY(-1px)" : "none",
          boxShadow: !loading ? "lg" : "none"
        }}
        transition="all 0.2s"
      >
        {loading && <ButtonLoadingSpinner />}
        {loading ? 'Signing In...' : 'Sign In'}
      </Button>

      {/* Help Text */}
      <Text 
        textAlign="center" 
        fontSize="xs" 
        color="gray.500"
        fontFamily="'Roboto', sans-serif"
      >
        Need an account? Switch to the Sign Up tab above
      </Text>
    </VStack>
  );
} 