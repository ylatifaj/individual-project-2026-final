import React from 'react';
import { 
  Alert, 
  AlertIcon, 
  AlertTitle, 
  AlertDescription,
  Box,
  Button,
  VStack,
  Text,
  Heading
} from '@chakra-ui/react';
import { FiRefreshCw, FiAlertTriangle } from 'react-icons/fi';

/**
 * Reusable Error Display Components
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Consistent error presentation
 * - Different error types and severities
 * - Built-in retry functionality
 * - Accessible error messages
 */

/**
 * Inline error alert component
 */
export function ErrorAlert({ 
  title = 'Error',
  message, 
  status = 'error',
  variant = 'left-accent',
  onRetry,
  retryText = 'Try Again',
  showRetry = false,
  ...props 
}) {
  return (
    <Alert status={status} variant={variant} borderRadius="md" {...props}>
      <AlertIcon />
      <Box flex="1">
        <AlertTitle fontFamily="'Roboto', sans-serif">
          {title}
        </AlertTitle>
        {message && (
          <AlertDescription fontFamily="'Roboto', sans-serif">
            {message}
          </AlertDescription>
        )}
        {showRetry && onRetry && (
          <Button
            size="sm"
            colorScheme="red"
            variant="outline"
            leftIcon={<FiRefreshCw />}
            onClick={onRetry}
            mt={2}
            fontFamily="'Roboto', sans-serif"
          >
            {retryText}
          </Button>
        )}
      </Box>
    </Alert>
  );
}

/**
 * Full page error display
 */
export function ErrorPage({ 
  title = 'Something went wrong',
  message = 'An unexpected error occurred. Please try again.',
  onRetry,
  retryText = 'Reload Page',
  showRetry = true
}) {
  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minH="400px"
      p={8}
    >
      <VStack spacing={6} textAlign="center" maxW="md">
        <Box color="red.500" fontSize="4xl">
          <FiAlertTriangle />
        </Box>
        
        <VStack spacing={3}>
          <Heading 
            size="lg" 
            color="gray.700"
            fontFamily="'Roboto', sans-serif"
          >
            {title}
          </Heading>
          
          <Text 
            color="gray.600" 
            fontSize="md"
            fontFamily="'Roboto', sans-serif"
            lineHeight="tall"
          >
            {message}
          </Text>
        </VStack>

        {showRetry && (
          <Button
            colorScheme="blue"
            leftIcon={<FiRefreshCw />}
            onClick={onRetry || (() => window.location.reload())}
            fontFamily="'Roboto', sans-serif"
          >
            {retryText}
          </Button>
        )}
      </VStack>
    </Box>
  );
}

/**
 * Form field error display
 */
export function FieldError({ message, ...props }) {
  if (!message) return null;
  
  return (
    <Text 
      color="red.500" 
      fontSize="sm" 
      mt={1}
      fontFamily="'Roboto', sans-serif"
      {...props}
    >
      {message}
    </Text>
  );
}

/**
 * Network error specific component
 */
export function NetworkError({ onRetry, retryText = 'Retry Connection' }) {
  return (
    <ErrorAlert
      title="Connection Error"
      message="Unable to connect to the server. Please check your internet connection."
      status="warning"
      showRetry={true}
      onRetry={onRetry}
      retryText={retryText}
    />
  );
}

/**
 * Authentication error component
 */
export function AuthError({ onLogin, loginText = 'Log In Again' }) {
  return (
    <ErrorAlert
      title="Authentication Required"
      message="Your session has expired. Please log in again to continue."
      status="warning"
      showRetry={true}
      onRetry={onLogin || (() => window.location.href = '/')}
      retryText={loginText}
    />
  );
}

/**
 * Permission error component
 */
export function PermissionError({ 
  message = "You don't have permission to access this resource." 
}) {
  return (
    <ErrorAlert
      title="Access Denied"
      message={message}
      status="warning"
    />
  );
} 