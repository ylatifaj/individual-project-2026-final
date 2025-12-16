import React from 'react';
import './App.css';
import { BrowserRouter as Router } from 'react-router-dom';
import { AppBody } from './shared/components/layout/AppBody';
import ErrorBoundary from './shared/components/ErrorBoundary';

/**
 * Main App Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Using improved AppBody with better routing
 * - Top-level error boundary for application-wide error handling
 * - Cleaner component structure
 * - Better separation of concerns
 */
function App() {
  return (
    <ErrorBoundary>
      <div className="App">
        <Router>
          <AppBody />
        </Router>
      </div>
    </ErrorBoundary>
  );
}

export default App;
