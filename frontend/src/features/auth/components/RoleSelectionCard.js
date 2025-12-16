import React from 'react';
import { 
  Box,
  Text,
  HStack,
  VStack,
  Radio,
  Icon,
  useColorModeValue
} from '@chakra-ui/react';
import { FaBuilding, FaUser } from 'react-icons/fa';

/**
 * Role Selection Card Component
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Reusable role selection UI
 * - Visual feedback for selection state
 * - Better accessibility
 * - Consistent styling
 */
export function RoleSelectionCard({
  value,
  label,
  description,
  isSelected,
  onClick,
  isDisabled = false
}) {
  const borderColor = useColorModeValue(
    isSelected ? 'blue.400' : 'gray.200',
    isSelected ? 'blue.300' : 'gray.600'
  );
  
  const bgColor = useColorModeValue(
    isSelected ? 'blue.50' : 'white',
    isSelected ? 'blue.900' : 'gray.800'
  );

  const hoverBg = useColorModeValue('gray.50', 'gray.700');

  const getIcon = () => {
    if (value === 'CONTROLLER') return FaBuilding;
    if (value === 'SUBJECT') return FaUser;
    return FaUser;
  };

  const getColorScheme = () => {
    if (value === 'CONTROLLER') return 'blue';
    if (value === 'SUBJECT') return 'green';
    return 'blue';
  };

  return (
    <Box
      p={4}
      border="2px"
      borderColor={borderColor}
      borderRadius="lg"
      bg={bgColor}
      cursor={isDisabled ? 'not-allowed' : 'pointer'}
      onClick={isDisabled ? undefined : onClick}
      transition="all 0.2s"
      _hover={isDisabled ? {} : {
        bg: isSelected ? bgColor : hoverBg,
        borderColor: isSelected ? 'blue.500' : 'gray.300',
        transform: 'translateY(-1px)',
        boxShadow: 'md'
      }}
      opacity={isDisabled ? 0.6 : 1}
      w="full"
    >
      <HStack spacing={3} align="flex-start">
        {/* Radio Button */}
        <Radio
          value={value}
          isChecked={isSelected}
          colorScheme={getColorScheme()}
          isDisabled={isDisabled}
          mt={1}
          onChange={() => {}} // Handled by parent onClick
        />

        {/* Icon */}
        <Icon
          as={getIcon()}
          color={isSelected ? `${getColorScheme()}.500` : 'gray.400'}
          boxSize={5}
          mt={1}
          flexShrink={0}
        />

        {/* Content */}
        <VStack align="flex-start" spacing={1} flex={1}>
          <Text
            fontWeight="bold"
            fontSize="md"
            color={isSelected ? `${getColorScheme()}.700` : 'gray.700'}
            fontFamily="'Roboto', sans-serif"
          >
            {label}
          </Text>
          <Text
            fontSize="sm"
            color="gray.600"
            lineHeight="short"
            fontFamily="'Roboto', sans-serif"
          >
            {description}
          </Text>
        </VStack>
      </HStack>
    </Box>
  );
} 