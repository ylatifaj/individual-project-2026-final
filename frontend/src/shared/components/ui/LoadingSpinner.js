import React from 'react';
import { Spinner, Box, Text, VStack } from '@chakra-ui/react';

/**
 * Reusable Loading Spinner Component
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Consistent loading states across the app
 * - Configurable size and colors
 * - Optional loading text
 * - Accessible with proper ARIA labels
 */
export function LoadingSpinner({ 
  size = 'md', 
  color = 'blue.500', 
  message = 'Loading...', 
  showMessage = false,
  centered = true,
  ...props 
}) {
  const spinner = (
    <Spinner 
      size={size} 
      color={color} 
      thickness="4px"
      speed="0.65s"
      emptyColor="gray.200"
      role="status"
      aria-label={message}
      {...props}
    />
  );

  const content = showMessage ? (
    <VStack spacing={3}>
      {spinner}
      <Text fontSize="sm" color="gray.600" fontFamily="'Roboto', sans-serif">
        {message}
      </Text>
    </VStack>
  ) : spinner;

  if (centered) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minH="200px"
        w="full"
      >
        {content}
      </Box>
    );
  }

  return content;
}

/**
 * Full page loading overlay
 */
export function LoadingOverlay({ 
  isVisible = true, 
  message = 'Loading...', 
  backdropColor = 'whiteAlpha.800' 
}) {
  if (!isVisible) return null;

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg={backdropColor}
      display="flex"
      justifyContent="center"
      alignItems="center"
      zIndex={9999}
      backdropFilter="blur(2px)"
    >
      <LoadingSpinner 
        size="xl" 
        showMessage={true} 
        message={message}
        centered={false}
      />
    </Box>
  );
}

/**
 * Inline loading for buttons
 */
export function ButtonLoadingSpinner({ size = 'sm', color = 'current' }) {
  return (
    <Spinner 
      size={size} 
      color={color}
      thickness="2px"
      speed="0.65s"
      emptyColor="currentColor"
      opacity={0.6}
      mr={2}
    />
  );
} 