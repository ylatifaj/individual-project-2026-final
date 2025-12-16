import React from 'react';
import { 
  Box, 
  Heading, 
  Text, 
  VStack
} from '@chakra-ui/react';

/**
 * Brand Section Component
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Focused single responsibility (branding)
 * - Clean minimal design
 * - Better visual hierarchy
 * - Modular design
 */
export function BrandSection() {
  return (
    <VStack 
      align={{ base: 'center', lg: 'flex-start' }} 
      spacing={8} 
      flex="0 0 auto"
      textAlign={{ base: 'center', lg: 'left' }}
      maxW="500px"
    >
      {/* Main Brand */}
      <Box>
        <Heading 
          size="3xl" 
          color="blue.600" 
          fontWeight="bold"
          mb={4}
          fontFamily="'Roboto', sans-serif"
        >
          DataVault
        </Heading>
        
        <Text 
          fontSize="xl" 
          color="gray.700"
          lineHeight="tall"
          fontFamily="'Roboto', sans-serif"
          textAlign={{ base: 'center', lg: 'justify' }}
          mb={6}
          border="none"
          boxShadow="none"
          bg="transparent"
          p={0}
        >
          A secure platform for managing and accessing your personal data across multiple databases. 
          Take control of your digital footprint with advanced privacy controls and seamless data integration.
        </Text>
      </Box>
    </VStack>
  );
} 