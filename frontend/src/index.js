import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { ChakraProvider } from '@chakra-ui/react';
import App from './App';

// Import improved contexts from new core directory
import { AuthProvider } from './core/contexts/AuthContext';
import { EntityProvider } from './core/contexts/EntitiesContext';
import ErrorBoundary from './shared/components/ErrorBoundary';

/**
 * Application Entry Point
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Using enhanced context providers from core directory
 * - Top-level error boundary for maximum error coverage
 * - Cleaner provider hierarchy
 * - Better error handling at the root level
 */

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <ChakraProvider>
        <AuthProvider>
          <EntityProvider>
            <App />
          </EntityProvider>
        </AuthProvider>
      </ChakraProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
