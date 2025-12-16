import React from 'react';
import { 
  Box, 
  Container, 
  Flex,
  useColorModeValue
} from '@chakra-ui/react';
import { BrandSection } from './BrandSection';
import { LoginForm } from './LoginForm';

/**
 * Landing Page Component - Redesigned with better architecture
 * 
 * ARCHITECTURE IMPROVEMENTS:
 * - Decomposed into smaller, focused components
 * - Using custom hooks for auth logic
 * - Better separation of concerns
 * - Cleaner component composition
 */
function LandingPage() {
  const bgColor = useColorModeValue('gray.50', 'gray.900');

  return (
    <Box minH="100vh" bg={bgColor} fontFamily="'Roboto', sans-serif">
      <Container maxW="container.lg" py={16}>
        <Flex
          direction={{ base: 'column', lg: 'row' }}
          align="center"
          justify="center"
          gap={16}
          minH="80vh"
        >
          {/* Left Side - Branding and Features */}
          <BrandSection />

          {/* Right Side - Login Form */}
          <LoginForm />
        </Flex>
      </Container>
    </Box>
  );
}

export default LandingPage; 