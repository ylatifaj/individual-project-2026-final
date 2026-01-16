import React, { Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Box } from '@chakra-ui/react';
import { Navbar } from './Navbar';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { RequireController, RequireSubject, RequireAuth, PublicOnlyRoute } from '../auth/ProtectedRoute';
import ErrorBoundary from '../ErrorBoundary';

// Lazy load page components for better performance
const LandingPage = React.lazy(() => import('../../../features/auth/components/LandingPage'));
const HomePage = React.lazy(() => import('../../../features/auth/components/HomePage'));
const LoginModal = React.lazy(() => import('../../../features/auth/components/LoginModal'));
const SignUp = React.lazy(() => import('../../../features/auth/pages/SignUp'));
const UserData = React.lazy(() => import('../../../features/user-data/pages/UserData'));
const AddDatabase = React.lazy(() => import('../../../features/database-management/pages/AddDatabase'));
const ControllerDatabaseUsers = React.lazy(() => import('../../../features/database-management/pages/ControllerDatabaseUsers'));
const BuyData = React.lazy(() => import('../../../features/database-management/pages/BuyData'));

/**
 * Enhanced AppBody Component
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Lazy loading for better performance
 * - Error boundaries for each route
 * - Consistent loading states
 * - Better routing organization
 * - Improved layout handling
 */
export function AppBody() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';

  return (
    <ErrorBoundary>
      <Box minH="100vh">
        <Navbar />
        
        <Box>
          <Suspense 
            fallback={
              <LoadingSpinner 
                size="xl" 
                showMessage={true} 
                message="Loading page..." 
                centered={true}
              />
            }
          >
            <Routes>
              <Route 
                path="/" 
                element={
                  <ErrorBoundary>
                    <LandingPage />
                  </ErrorBoundary>
                } 
              />
              {/* Home Page - Authenticated Users Only */}
              <Route 
                path="/home" 
                element={
                  <RequireAuth>
                    <ErrorBoundary>
                      <HomePage />
                    </ErrorBoundary>
                  </RequireAuth>
                } 
              />
              <Route 
                path="/login" 
                element={
                  <PublicOnlyRoute>
                    <ErrorBoundary>
                      <LoginModal />
                    </ErrorBoundary>
                  </PublicOnlyRoute>
                } 
              />
              <Route 
                path="/signup" 
                element={
                  <PublicOnlyRoute>
                    <ErrorBoundary>
                      <SignUp />
                    </ErrorBoundary>
                  </PublicOnlyRoute>
                } 
              />
              {/* User Data Route - SUBJECTS ONLY */}
              <Route 
                path="/userdata" 
                element={
                  <RequireSubject>
                    <ErrorBoundary>
                      <UserData />
                    </ErrorBoundary>
                  </RequireSubject>
                } 
              />
              {/* Database Management Route - CONTROLLERS ONLY */}
              <Route 
                path="/database" 
                element={
                  <RequireController>
                    <ErrorBoundary>
                      <AddDatabase />
                    </ErrorBoundary>
                  </RequireController>
                } 
              />
              {/* Controller Database Users Route - CONTROLLERS ONLY */}
              <Route 
                path="/controller-database-users" 
                element={
                  <RequireController>
                    <ErrorBoundary>
                      <ControllerDatabaseUsers />
                    </ErrorBoundary>
                  </RequireController>
                } 
              />
              {/* Buy Data Route - CONTROLLERS ONLY */}
              <Route 
                path="/buy-data" 
                element={
                  <RequireController>
                    <ErrorBoundary>
                      <BuyData />
                    </ErrorBoundary>
                  </RequireController>
                } 
              />
              
              {/* 404 Route */}
              <Route 
                path="*" 
                element={
                  <ErrorBoundary>
                    <NotFoundPage />
                  </ErrorBoundary>
                } 
              />
            </Routes>
          </Suspense>
        </Box>
      </Box>
    </ErrorBoundary>
  );
}

/**
 * 404 Not Found Page Component
 */
function NotFoundPage() {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minH="400px"
      p={8}
      textAlign="center"
    >
      <Box fontSize="6xl" mb={4}>
        🔍
      </Box>
      <Box fontSize="2xl" fontWeight="bold" color="gray.700" mb={2}>
        Page Not Found
      </Box>
      <Box color="gray.600" mb={6}>
        The page you're looking for doesn't exist.
      </Box>
      <Box
        as="a"
        href="/"
        color="blue.500"
        textDecoration="underline"
        _hover={{ color: "blue.600" }}
      >
        Return to Home
      </Box>
    </Box>
  );
}

export default AppBody; 