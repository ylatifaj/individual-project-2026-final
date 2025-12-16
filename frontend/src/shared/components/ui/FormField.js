import React from 'react';
import { 
  FormControl, 
  FormLabel, 
  Input, 
  Textarea,
  Select,
  FormErrorMessage,
  FormHelperText,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Icon
} from '@chakra-ui/react';

/**
 * Reusable Form Field Component
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Consistent form styling across the app
 * - Built-in validation state handling
 * - Support for different input types
 * - Accessible form controls
 * - Flexible configuration
 */
export function FormField({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  helperText,
  isRequired = false,
  isDisabled = false,
  size = 'md',
  leftIcon,
  rightIcon,
  leftElement,
  rightElement,
  inputProps = {},
  ...props
}) {
  const isInvalid = !!error;

  const renderInput = () => {
    const baseProps = {
      type,
      placeholder,
      value,
      onChange,
      isInvalid,
      isDisabled,
      size,
      fontFamily: "'Roboto', sans-serif",
      bg: isDisabled ? "gray.100" : "gray.50",
      border: "1px",
      borderColor: isInvalid ? "red.300" : "gray.300",
      _focus: {
        borderColor: isInvalid ? "red.400" : "blue.400",
        boxShadow: `0 0 0 1px ${isInvalid ? "#F56565" : "#3182ce"}`
      },
      _hover: {
        borderColor: isInvalid ? "red.400" : "gray.400"
      },
      ...inputProps
    };

    // Handle different input types
    if (type === 'textarea') {
      return <Textarea {...baseProps} />;
    }

    if (type === 'select') {
      return (
        <Select {...baseProps}>
          {inputProps.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      );
    }

    // Regular input with optional icons/elements
    if (leftIcon || rightIcon || leftElement || rightElement) {
      return (
        <InputGroup size={size}>
          {leftIcon && (
            <InputLeftElement>
              <Icon as={leftIcon} color="gray.400" />
            </InputLeftElement>
          )}
          {leftElement && (
            <InputLeftElement>
              {leftElement}
            </InputLeftElement>
          )}
          <Input {...baseProps} />
          {rightIcon && (
            <InputRightElement>
              <Icon as={rightIcon} color="gray.400" />
            </InputRightElement>
          )}
          {rightElement && (
            <InputRightElement>
              {rightElement}
            </InputRightElement>
          )}
        </InputGroup>
      );
    }

    return <Input {...baseProps} />;
  };

  return (
    <FormControl isInvalid={isInvalid} isRequired={isRequired} {...props}>
      {label && (
        <FormLabel 
          fontFamily="'Roboto', sans-serif"
          color="gray.700"
          fontWeight="medium"
          mb={2}
        >
          {label}
        </FormLabel>
      )}
      
      {renderInput()}
      
      {error && (
        <FormErrorMessage fontFamily="'Roboto', sans-serif">
          {error}
        </FormErrorMessage>
      )}
      
      {helperText && !error && (
        <FormHelperText fontFamily="'Roboto', sans-serif" color="gray.500">
          {helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
}

/**
 * Specialized form fields for common use cases
 */

export function EmailField(props) {
  return (
    <FormField
      type="email"
      {...props}
    />
  );
}

export function PasswordField(props) {
  return (
    <FormField
      type="password"
      {...props}
    />
  );
}

export function NumberField(props) {
  return (
    <FormField
      type="number"
      {...props}
    />
  );
}

export function TextAreaField(props) {
  return (
    <FormField
      type="textarea"
      {...props}
    />
  );
}

export function SelectField({ options, ...props }) {
  return (
    <FormField
      type="select"
      inputProps={{ options }}
      {...props}
    />
  );
} 