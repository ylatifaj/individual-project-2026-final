import React, { useState } from 'react';
import { 
  Box, 
  Button, 
  VStack, 
  Heading,
  Divider,
  Text,
  useColorModeValue
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuthActions } from '../hooks/useAuth';
import { useApiRequest } from '../../../shared/hooks/useApiRequest';
import { LoadingSpinner, ButtonLoadingSpinner } from '../../../shared/components/ui/LoadingSpinner';
import { ErrorAlert } from '../../../shared/components/ui/ErrorDisplay';
import { FormField } from '../../../shared/components/ui/FormField';

/**
 * Login Form Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Using custom hooks for auth logic
 * - Better error handling with shared components
 * - Improved form validation
 * - Loading states with shared spinner
 * - Cleaner state management
 */
export function LoginForm() {
  const navigate = useNavigate();

  // Form state for username and password only
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [formErrors, setFormErrors] = useState({});

  // Auth context and API request hook
  const { login } = useAuthActions();
  const { loading, error, execute } = useApiRequest();

  // Color theme
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');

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

  const handleLogin = async () => {
    // Always validate first, regardless of current form state
    if (!validateForm()) {
      // Validation failed - errors are now set and will be displayed
      return;
    }

    // Only proceed with actual login if validation passes
    try {
      await execute(login, {
        username: formData.username.trim(),
        password: formData.password.trim()
      });
      // Navigation is handled by the auth context
    } catch (error) {
      // Error is handled by the useApiRequest hook
      console.error('Login failed:', error);
    }
  };

  const handleCreateAccount = () => {
    navigate('/signup');
  };

  const isFormValid = formData.username.trim() && formData.password.trim();

  return (
    <Box 
      flex="0 0 auto"
      maxW="400px" 
      w="full"
    >
      <Box
        bg={cardBg}
        p={8}
        borderRadius="xl"
        border="1px"
        borderColor={borderColor}
        boxShadow="lg"
      >
        <VStack spacing={6}>
          <Heading 
            size="lg" 
            color="gray.700" 
            textAlign="center" 
            fontFamily="'Roboto', sans-serif"
          >
            Welcome Back
          </Heading>

          {/* Error Display */}
          {error && (
            <ErrorAlert
              message={error}
              status="error"
              variant="left-accent"
            />
          )}
          
          <VStack spacing={4} w="full">
            {/* Hidden fake fields to confuse browser autocomplete */}
            <input 
              type="text" 
              style={{ display: 'none' }}
              tabIndex="-1"
              autoComplete="off"
              name="fake-field-1"
            />
            <input 
              type="text" 
              style={{ display: 'none' }}
              tabIndex="-1"
              autoComplete="off"
              name="fake-field-2"
            />
            
            <FormField
              label="Username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleInputChange('username')}
              error={formErrors.username}
              isRequired
              size="lg"
              inputProps={{
                autoComplete: "off",
                autoCapitalize: "off",
                autoCorrect: "off",
                spellCheck: "false",
                name: "not-a-username",
                role: "presentation",
                "data-lpignore": "true",
                "data-form-type": "other",
                "data-1p-ignore": "true"
              }}
            />
            
            <FormField
              label="Password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange('password')}
              error={formErrors.password}
              isRequired
              size="lg"
            />
            
            <Button
              colorScheme="blue"
              size="lg"
              w="full"
              onClick={handleLogin}
              fontFamily="'Roboto', sans-serif"
              bg="blue.500"
              color="white"
              _hover={{
                transform: !loading ? "translateY(-1px)" : "none",
                boxShadow: !loading ? "lg" : "none",
                bg: !loading ? "blue.600" : "blue.500"
              }}
              transition="all 0.2s"
            >
              {loading && <ButtonLoadingSpinner />}
              {loading ? 'Logging In...' : 'Log In'}
            </Button>
          </VStack>
          
        
          
          <Button
            variant="outline"
            colorScheme="green"
            size="lg"
            w="full"
            onClick={handleCreateAccount}
            isDisabled={loading}
            fontFamily="'Roboto', sans-serif"
            _hover={{
              transform: !loading ? "translateY(-1px)" : "none",
              boxShadow: !loading ? "lg" : "none"
            }}
            transition="all 0.2s"
          >
            Create New Account
          </Button>
        </VStack>
      </Box>
    </Box>
  );
} 