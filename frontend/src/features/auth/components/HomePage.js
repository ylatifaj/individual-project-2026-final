import React from 'react';
import { 
  Box, 
  Container, 
  VStack, 
  HStack,
  Heading, 
  Text, 
  Button,
  Flex,
  useColorModeValue,
  Icon,
  Circle
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuthStatus } from '../hooks/useAuth';
import { LoadingSpinner } from '../../../shared/components/ui/LoadingSpinner';
import { FiDatabase, FiShield, FiUsers, FiLock } from 'react-icons/fi';

/**
 * Home Page Component - Post-login landing page
 * 
 * Modern design inspired by data visualization platforms
 * Displays different content and actions based on user role
 */
function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated, user, loading, isController, isSubject } = useAuthStatus();
  
  const bgColor = useColorModeValue('white', 'gray.900');
  const textColor = useColorModeValue('gray.800', 'white');
  const subtitleColor = useColorModeValue('gray.600', 'gray.300');

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <LoadingSpinner 
        size="xl" 
        showMessage={true} 
        message="Loading..." 
        centered={true}
      />
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    navigate('/');
    return null;
  }

  const handleDataSubjectAction = () => {
    navigate('/userdata');
  };

  const handleDataControllerAction = () => {
    navigate('/database');
  };

  const handleControllerUsersAction = () => {
    navigate('/controller-database-users');
  };

  const handleLearnMore = () => {
    // Navigate to a help or about page, or show more info
    // For now, we can navigate to the specific page based on role
    if (isSubject) {
      navigate('/userdata');
    } else if (isController) {
      navigate('/database');
    }
  };

  return (
    <Box minH="100vh" bg={bgColor} fontFamily="'Inter', 'Roboto', sans-serif">
      {/* Hero Section */}
      <Container maxW="container.xl" pt={{ base: 1, md: 2 }} pb={{ base: 8, md: 12 }}>
        <Flex
          direction={{ base: 'column', lg: 'row' }}
          align="center"
          justify="space-between"
          gap={{ base: 8, lg: 16 }}
          minH={{ base: 'auto', lg: '60vh' }}
        >
          {/* Left Column - Content */}
          <VStack
            align={{ base: 'center', lg: 'flex-start' }}
            spacing={6}
            flex={1}
            textAlign={{ base: 'center', lg: 'left' }}
            maxW={{ base: '100%', lg: '600px' }}
          >

            {/* Main Heading - Role Specific */}
            {isSubject && (
              <Heading
                fontSize={{ base: '3xl', md: '4xl', lg: '5xl' }}
                fontWeight="800"
                lineHeight="1.1"
                color={textColor}
                letterSpacing="-0.02em"
              >
                Your data,{' '}
                <Text as="span" color="blue.500">
                  instantly
                </Text>
                <br />
                accessible.
              </Heading>
            )}

            {isController && (
              <Heading
                fontSize={{ base: '3xl', md: '4xl', lg: '5xl' }}
                fontWeight="800"
                lineHeight="1.1"
                color={textColor}
                letterSpacing="-0.02em"
              >
                Your databases,{' '}
                <Text as="span" color="green.500">
                  perfectly
                </Text>
                <br />
                managed.
              </Heading>
            )}

            {/* Subtitle */}
            <Text
              fontSize={{ base: 'lg', md: 'xl' }}
              color={subtitleColor}
              maxW="500px"
              lineHeight="1.6"
              border="none"
            >
              {isSubject 
                ? 'Discover what data companies have about you and take control of your privacy settings.'
                : 'Connect your databases and ensure compliance with privacy regulations effortlessly.'
              }
            </Text>

            {/* Action Buttons */}
            <Button
              size="lg"
              colorScheme={isSubject ? "blue" : "green"}
              bg={isSubject ? "blue.500" : "green.500"}
              color="white"
              w="full"
              maxW="500px"
              py={6}
              fontSize="md"
              fontWeight="600"
              borderRadius="lg"
              onClick={isSubject ? handleDataSubjectAction : handleDataControllerAction}
              _hover={{
                transform: "translateY(-2px)",
                boxShadow: "xl",
                bg: isSubject ? "blue.600" : "green.600"
              }}
              transition="all 0.3s"
            >
              {isSubject ? 'See My Data' : 'Add Database'}
            </Button>

            {/* Second action button for controllers */}
            {isController && (
              <Button
                size="lg"
                colorScheme="teal"
                bg="teal.500"
                color="white"
                w="full"
                maxW="500px"
                py={6}
                fontSize="md"
                fontWeight="600"
                borderRadius="lg"
                onClick={handleControllerUsersAction}
                _hover={{
                  transform: "translateY(-2px)",
                  boxShadow: "xl",
                  bg: "teal.600"
                }}
                transition="all 0.3s"
              >
                View My Database Users
              </Button>
            )}
          </VStack>

          {/* Right Column - Visual Element */}
          <Box
            flex={1}
            display="flex"
            justifyContent="center"
            alignItems="center"
            position="relative"
            minH={{ base: '300px', lg: '400px' }}
          >
            <ModernGraphic isSubject={isSubject} />
          </Box>
        </Flex>
      </Container>

      {/* Trust Section */}
      <Container maxW="container.xl" pb={8}>
        <VStack spacing={4} align="center">
          <Text
            fontSize="md"
            color={subtitleColor}
            textAlign="center"
            fontWeight="500"
          >
          </Text>
          
          {/* Feature Icons */}
          <HStack spacing={12} flexWrap="wrap" justify="center">
            <FeatureIcon icon={FiShield} label="Privacy First" />
            <FeatureIcon icon={FiLock} label="Secure" />
            <FeatureIcon icon={FiDatabase} label="Compliant" />
            <FeatureIcon icon={FiUsers} label="Transparent" />
          </HStack>
        </VStack>
      </Container>
    </Box>
  );
}

/**
 * Modern Graphic Component - Abstract visual element
 */
function ModernGraphic({ isSubject }) {
  const primaryColor = isSubject ? 'blue.500' : 'green.500';
  const secondaryColor = isSubject ? 'blue.300' : 'green.300';
  const accentColor = isSubject ? 'blue.100' : 'green.100';

  return (
    <Box position="relative" w="full" h="full" display="flex" justifyContent="center" alignItems="center">
      {/* Background circles */}
      <Circle
        size="300px"
        bg={accentColor}
        position="absolute"
        opacity={0.3}
        animation="float 6s ease-in-out infinite"
      />
      <Circle
        size="200px"
        bg={secondaryColor}
        position="absolute"
        opacity={0.6}
        animation="float 4s ease-in-out infinite reverse"
      />
      <Circle
        size="120px"
        bg={primaryColor}
        position="absolute"
        opacity={0.8}
        animation="float 3s ease-in-out infinite"
      />
      
      {/* Central icon */}
      <Circle
        size="80px"
        bg="white"
        boxShadow="xl"
        display="flex"
        alignItems="center"
        justifyContent="center"
        position="relative"
        zIndex={1}
      >
        <Icon
          as={isSubject ? FiShield : FiDatabase}
          w={8}
          h={8}
          color={primaryColor}
        />
      </Circle>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-20px) scale(1.05); }
        }
      `}</style>
    </Box>
  );
}

/**
 * Feature Icon Component
 */
function FeatureIcon({ icon, label }) {
  const iconBg = useColorModeValue('gray.100', 'gray.700');
  const iconColor = useColorModeValue('gray.600', 'gray.300');
  
  return (
    <VStack spacing={2} align="center">
      <Circle size="48px" bg={iconBg}>
        <Icon as={icon} w={5} h={5} color={iconColor} />
      </Circle>
      <Text fontSize="sm" color={iconColor} fontWeight="medium">
        {label}
      </Text>
    </VStack>
  );
}

export default HomePage; 