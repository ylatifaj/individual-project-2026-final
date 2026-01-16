import React from 'react';
import {
  Box,
  Flex,
  Text,
  Button,
  Container,
  HStack,
  useColorModeValue
} from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStatus, useAuthActions, useRole } from '../../../features/auth/hooks/useAuth';

/**
 * Enhanced Navbar Component
 * 
 * Clean, role-based navigation with proper styling
 */
export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStatus();
  const { logout } = useAuthActions();
  const { isController, isSubject } = useRole();
  
  // Don't show navbar on landing page
  const isLandingPage = location.pathname === '/';
  
  if (isLandingPage) {
    return null;
  }

  // Dynamic colors based on user role
  const bgColor = isController ? 'green.700' : 'blue.700';
  const hoverBg = isController ? 'green.800' : 'blue.800';
  const textColor = 'white';

  // Check current page for active state
  const isHomePage = location.pathname === '/home';
  const isDataPage = location.pathname === '/userdata' || location.pathname === '/database';
  const isControllerUsersPage = location.pathname === '/controller-database-users';
  const isBuyDataPage = location.pathname === '/buy-data';

  const handleTitleClick = () => {
    if (isAuthenticated) {
      navigate('/home');
    } else {
      navigate('/');
    }
  };

  const handleHomeClick = () => {
    navigate('/home');
  };

  const handleRoleSpecificAction = () => {
    if (isSubject) {
      navigate('/userdata');
    } else if (isController) {
      navigate('/database');
    }
  };

  const handleControllerUsersClick = () => {
    navigate('/controller-database-users');
  };

  const handleBuyDataClick = () => {
    navigate('/buy-data');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <Box 
      bg={bgColor} 
      py={{ base: 3, md: 4 }} 
      shadow="md" 
      position="sticky" 
      top={0} 
      zIndex={1000}
    >
      <Container maxW="container.xl">
        <Flex justify="space-between" align="center">
          {/* Left side - DataVault title (completely clean, no border) */}
          <Text
            fontSize={{ base: "xl", md: "2xl" }}
            fontWeight="bold"
            color={textColor}
            fontFamily="'Inter', 'Roboto', sans-serif"
            cursor="pointer"
            onClick={handleTitleClick}
            _hover={{
              opacity: 0.9
            }}
            transition="all 0.2s"
          >
            DataVault
          </Text>

          {/* Right side - Navigation buttons */}
          {isAuthenticated ? (
            <HStack spacing={4}>
              {/* Home Button */}
              <Button
                variant={isHomePage ? "outline" : "ghost"}
                color={textColor}
                borderColor={isHomePage ? textColor : "transparent"}
                fontFamily="'Inter', 'Roboto', sans-serif"
                size={{ base: "sm", md: "md" }}
                onClick={handleHomeClick}
                _hover={{
                  bg: hoverBg,
                  borderColor: textColor
                }}
                _active={{
                  bg: hoverBg
                }}
                _focus={{
                  boxShadow: "none",
                  outline: "none"
                }}
                _focusVisible={{
                  boxShadow: "none",
                  outline: "none"
                }}
                fontWeight="500"
              >
                Home
              </Button>

              {/* Role-specific action button */}
              <Button
                variant={isDataPage ? "outline" : "ghost"}
                color={textColor}
                borderColor={isDataPage ? textColor : "transparent"}
                fontFamily="'Inter', 'Roboto', sans-serif"
                size={{ base: "sm", md: "md" }}
                onClick={handleRoleSpecificAction}
                _hover={{
                  bg: hoverBg,
                  borderColor: textColor
                }}
                _active={{
                  bg: hoverBg
                }}
                _focus={{
                  boxShadow: "none",
                  outline: "none"
                }}
                _focusVisible={{
                  boxShadow: "none",
                  outline: "none"
                }}
                fontWeight="500"
              >
                {isSubject ? 'See Data' : 'Add Database'}
              </Button>

              {/* Controller Database Users button - CONTROLLERS ONLY */}
              {isController && (
                <Button
                  variant={isControllerUsersPage ? "outline" : "ghost"}
                  color={textColor}
                  borderColor={isControllerUsersPage ? textColor : "transparent"}
                  fontFamily="'Inter', 'Roboto', sans-serif"
                  size={{ base: "sm", md: "md" }}
                  onClick={handleControllerUsersClick}
                  _hover={{
                    bg: hoverBg,
                    borderColor: textColor
                  }}
                  _active={{
                    bg: hoverBg
                  }}
                  _focus={{
                    boxShadow: "none",
                    outline: "none"
                  }}
                  _focusVisible={{
                    boxShadow: "none",
                    outline: "none"
                  }}
                  fontWeight="500"
                >
                  View Users
                </Button>
              )}

              {/* Buy Data - CONTROLLERS ONLY */}
              {isController && (
                <Button
                  variant={isBuyDataPage ? "outline" : "ghost"}
                  color={textColor}
                  borderColor={isBuyDataPage ? textColor : "transparent"}
                  fontFamily="'Inter', 'Roboto', sans-serif"
                  size={{ base: "sm", md: "md" }}
                  onClick={handleBuyDataClick}
                  _hover={{
                    bg: hoverBg,
                    borderColor: textColor
                  }}
                  _active={{
                    bg: hoverBg
                  }}
                  _focus={{
                    boxShadow: "none",
                    outline: "none"
                  }}
                  _focusVisible={{
                    boxShadow: "none",
                    outline: "none"
                  }}
                  fontWeight="500"
                >
                  Buy Data
                </Button>
              )}

              {/* Logout Button - no border */}
              <Button
                variant="ghost"
                color={textColor}
                fontFamily="'Inter', 'Roboto', sans-serif"
                size={{ base: "sm", md: "md" }}
                onClick={handleLogout}
                _hover={{
                  bg: hoverBg
                }}
                _active={{
                  bg: hoverBg
                }}
                _focus={{
                  boxShadow: "none",
                  outline: "none"
                }}
                _focusVisible={{
                  boxShadow: "none",
                  outline: "none"
                }}
                fontWeight="500"
              >
                Log Out
              </Button>
            </HStack>
          ) : (
            <Button
              variant="outline"
              color={textColor}
              borderColor={textColor}
              fontFamily="'Inter', 'Roboto', sans-serif"
              size={{ base: "sm", md: "md" }}
              onClick={() => navigate('/')}
              _hover={{
                bg: "whiteAlpha.200"
              }}
              _active={{
                bg: "whiteAlpha.300"
              }}
              fontWeight="500"
            >
              Log In
            </Button>
          )}
        </Flex>
      </Container>
    </Box>
  );
}

export default Navbar; 