import React from 'react';
import { ErrorPage } from './ui/ErrorDisplay';

/**
 * Error Boundary Component
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Catches JavaScript errors anywhere in the component tree
 * - Prevents app crashes and shows user-friendly error messages
 * - Logs errors for debugging
 * - Provides recovery mechanisms
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null 
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Log error details for debugging
    console.error('Error Boundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });

    // You can also log the error to an error reporting service here
    // logErrorToService(error, errorInfo);
  }

  handleRetry = () => {
    // Reset error state to retry rendering
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null 
    });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.handleRetry);
      }

      // Default error page
      return (
        <ErrorPage
          title="Something went wrong"
          message="An unexpected error occurred in the application. Please try refreshing the page."
          onRetry={this.handleRetry}
          retryText="Try Again"
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Hook-based error boundary for functional components
 */
export function useErrorHandler() {
  return (error, errorInfo) => {
    console.error('Error caught by error handler:', error, errorInfo);
    // You can implement custom error handling logic here
  };
}

/**
 * HOC for wrapping components with error boundary
 */
export function withErrorBoundary(Component, fallback) {
  return function WrappedComponent(props) {
    return (
      <ErrorBoundary fallback={fallback}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };
}

export default ErrorBoundary; 