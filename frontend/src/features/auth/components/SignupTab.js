import React, { useState } from 'react';
import { 
  VStack, 
  Button,
  Text,
  Alert,
  AlertIcon,
  Icon,
  useToast
} from '@chakra-ui/react';
import { FiUserPlus } from 'react-icons/fi';
import { useAuthActions } from '../hooks/useAuth';
import { useApiRequest } from '../../../shared/hooks/useApiRequest';
import { ErrorAlert } from '../../../shared/components/ui/ErrorDisplay';
import { FormField, SelectField } from '../../../shared/components/ui/FormField';
import { ButtonLoadingSpinner } from '../../../shared/components/ui/LoadingSpinner';
import { RoleSelectionCard } from './RoleSelectionCard';

/**
 * Signup Tab Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Focused on registration functionality only
 * - Better form validation with comprehensive checks
 * - Improved role selection UX
 * - Success handling with toast notifications
 * - Using shared components for consistency
 */
export function SignupTab({ onClose, onSwitchToLogin }) {
  const { signup } = useAuthActions();
  const { loading, error, execute } = useApiRequest();
  const toast = useToast();
  
  const [formData, setFormData] = useState({
    name: '',
    surname: '',
    username: '',
    password: '',
    afm: '',
    role: ''
  });
  const [formErrors, setFormErrors] = useState({});

  const roleOptions = [
    { 
      value: 'CONTROLLER', 
      label: 'Data Controller',
      description: 'For organizations that manage databases and want to make their data accessible through the platform.'
    },
    { 
      value: 'SUBJECT', 
      label: 'Data Subject',
      description: 'For individuals who want to view and manage their personal data stored across different databases.'
    }
  ];

  const handleInputChange = (field) => (e) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleRoleChange = (role) => {
    setFormData(prev => ({ ...prev, role }));
    if (formErrors.role) {
      setFormErrors(prev => ({ ...prev, role: '' }));
    }
  };

  const validatePassword = (password) => {
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter (A-Z)';
    }
    
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter (a-z)';
    }
    
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number (0-9)';
    }
    
    if (!/[~`!@#$%^&*()_\-+={}[\]|\\:;"'<,>.?/]/.test(password)) {
      return 'Password must contain at least one special character (~`!@#$%^&*()_-+={[}]|\\:;"\'<,>.?/)';
    }
    
    return null; // Password is valid
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'First name is required';
    }
    if (!formData.surname.trim()) {
      errors.surname = 'Last name is required';
    }
    if (!formData.username.trim()) {
      errors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    if (!formData.password.trim()) {
      errors.password = 'Password is required';
    } else {
      const passwordError = validatePassword(formData.password);
      if (passwordError) {
        errors.password = passwordError;
      }
    }
    if (!formData.afm.trim()) {
      errors.afm = 'AFM (Tax ID) is required';
    } else if (!/^\d+$/.test(formData.afm.trim())) {
      errors.afm = 'AFM must contain only numbers';
    }
    if (!formData.role) {
      errors.role = 'Please select your user type';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      await execute(signup, {
        name: formData.name.trim(),
        surname: formData.surname.trim(),
        username: formData.username.trim(),
        password: formData.password.trim(),
        afm: formData.afm.trim(),
        role: formData.role,
        onSuccess: () => {
          // Show success toast
          toast({
            title: 'Account Created Successfully!',
            description: 'You can now log in with your username and password.',
            status: 'success',
            duration: 5000,
            isClosable: true,
            position: 'top'
          });
          
          // Switch to login tab
          onSwitchToLogin();
        }
      });
    } catch (error) {
      // Check if the error is about username already existing
      if (error.message && error.message.includes('Username already exists')) {
        // Set the error under the username field instead of showing general error
        setFormErrors(prev => ({ 
          ...prev, 
          username: 'Username already exists. Please choose a different username.' 
        }));
        // Clear the general error so it doesn't show above the form
        return; // Don't let the error bubble up to the useApiRequest hook
      }
      
      // For other errors, let them be handled by the useApiRequest hook
      console.error('Signup failed:', error);
      // Re-throw to let useApiRequest handle it normally
      throw error;
    }
  };

  const isFormValid = formData.name.trim() && 
                     formData.surname.trim() && 
                     formData.username.trim() &&
                     formData.password.trim() &&
                     formData.afm.trim() &&
                     formData.role;

  return (
    <VStack spacing={5} align="stretch">
      {/* Welcome Message */}
      <Text 
        textAlign="center" 
        color="gray.600" 
        fontSize="sm"
        fontFamily="'Roboto', sans-serif"
      >
        Create your DataVault account to get started
      </Text>

      {/* Error Display */}
      {error && (
        <ErrorAlert
          message={error}
          status="error"
          variant="left-accent"
        />
      )}

      {/* Signup Form */}
      <VStack spacing={4}>
        <FormField
          label="First Name"
          placeholder="Enter your first name"
          value={formData.name}
          onChange={handleInputChange('name')}
          error={formErrors.name}
          isRequired
          isDisabled={loading}
        />
        
        <FormField
          label="Last Name"
          placeholder="Enter your last name"
          value={formData.surname}
          onChange={handleInputChange('surname')}
          error={formErrors.surname}
          isRequired
          isDisabled={loading}
        />
        
        <FormField
          label="Username"
          placeholder="Enter your username"
          value={formData.username}
          onChange={handleInputChange('username')}
          error={formErrors.username}
          isRequired
          isDisabled={loading}
        />
        
        <FormField
          label="Password"
          type="password"
          placeholder="Enter your password (min. 8 characters, uppercase, lowercase, numbers, special chars)"
          value={formData.password}
          onChange={handleInputChange('password')}
          error={formErrors.password}
          helperText="Choose a strong password with at least 8 characters, uppercase, lowercase, numbers, and special characters"
          isRequired
          isDisabled={loading}
        />
        
        <FormField
          label="AFM (Tax Identification Number)"
          placeholder="Enter your AFM"
          value={formData.afm}
          onChange={handleInputChange('afm')}
          error={formErrors.afm}
          helperText="Your tax identification number (numbers only)"
          isRequired
          isDisabled={loading}
        />

        {/* Role Selection */}
        <VStack align="stretch" spacing={3} w="full">
          <Text 
            fontSize="sm" 
            fontWeight="medium" 
            color="gray.700"
            fontFamily="'Roboto', sans-serif"
          >
            User Type <Text as="span" color="red.500">*</Text>
          </Text>
          <Text fontSize="xs" color="gray.600" fontFamily="'Roboto', sans-serif">
            Select your role to determine what features you can access:
          </Text>
          
          <VStack spacing={3}>
            {roleOptions.map((option) => (
              <RoleSelectionCard
                key={option.value}
                value={option.value}
                label={option.label}
                description={option.description}
                isSelected={formData.role === option.value}
                onClick={() => handleRoleChange(option.value)}
                isDisabled={loading}
              />
            ))}
          </VStack>
          
          {formErrors.role && (
            <Text color="red.500" fontSize="sm" fontFamily="'Roboto', sans-serif">
              {formErrors.role}
            </Text>
          )}
        </VStack>
      </VStack>

      {/* Info Alert */}
      <Alert status="info" size="sm" borderRadius="md">
        <AlertIcon />
        <Text fontSize="sm" fontFamily="'Roboto', sans-serif">
          Your role determines which features you can access. You can only select one role per account.
        </Text>
      </Alert>

      {/* Submit Button */}
      <Button
        colorScheme="green"
        size="lg"
        onClick={handleSubmit}
        isDisabled={!isFormValid || loading}
        fontFamily="'Roboto', sans-serif"
        leftIcon={loading ? undefined : <Icon as={FiUserPlus} />}
        _hover={{
          transform: !loading ? "translateY(-1px)" : "none",
          boxShadow: !loading ? "lg" : "none"
        }}
        transition="all 0.2s"
      >
        {loading && <ButtonLoadingSpinner />}
        {loading ? 'Creating Account...' : 'Create Account'}
      </Button>

      {/* Help Text */}
      <Text 
        textAlign="center" 
        fontSize="xs" 
        color="gray.500"
        fontFamily="'Roboto', sans-serif"
      >
        Already have an account? Switch to the Log In tab above
      </Text>
    </VStack>
  );
} 