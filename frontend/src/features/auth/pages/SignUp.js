import React, { useContext, useState } from 'react';
import { 
  Box, 
  Container,
  VStack,
  Heading,
  Text,
  Input,
  Button,
  FormControl,
  FormLabel,
  RadioGroup,
  Radio,
  Stack,
  Alert,
  AlertIcon,
  AlertTitle,
  useColorModeValue,
  Divider,
  useToast
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../core/contexts/AuthContext';

function SignUp() {
  const navigate = useNavigate();
  const { signup, login } = useContext(AuthContext);
  const toast = useToast();
  
  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [afm, setAfm] = useState('');
  const [role, setRole] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  
  const bgColor = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  
  const validatePassword = (password) => {
    if (!password || password.length < 8) {
      return 'Password must be at least 8 characters long';
    }
    
    if (!/[A-Z]/.test(password)) {
      return 'Password must contain at least one uppercase letter (A-Z)';
    }
    
    if (!/[a-z]/.test(password)) {
      return 'Password must contain at least one lowercase letter (a-z)';
    }
    
    if (!/[0-9]/.test(password)) {
      return 'Password must contain at least one number (0-9)';
    }
    
    if (!/[~`!@#$%^&*()_\-+={}[\]|\\:;"'<,>.?/]/.test(password)) {
      return 'Password must contain at least one special character (~`!@#$%^&*()_-+={[}]|\\:;"\'<,>.?/)';
    }
    
    return null; // Password is valid
  };

  const validateForm = () => {
    const errors = {};
    
    if (!name.trim()) {
      errors.name = 'First name is required';
    }
    
    if (!surname.trim()) {
      errors.surname = 'Last name is required';
    }
    
    if (!username.trim()) {
      errors.username = 'Username is required';
    } else if (username.length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }
    
    if (!password.trim()) {
      errors.password = 'Password is required';
    } else {
      const passwordError = validatePassword(password);
      if (passwordError) {
        errors.password = passwordError;
      }
    }
    
    if (!afm.trim()) {
      errors.afm = 'AFM is required';
    } else if (!/^\d+$/.test(afm.trim())) {
      errors.afm = 'AFM must contain only numbers';
    }
    
    if (!role) {
      errors.role = 'Please select your user type';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleInputChange = (field, value) => {
    // Clear field error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = async () => {
    setGeneralError('');

    // Validate form before submitting
    if (!validateForm()) {
      // Find first empty field and focus on it
      const firstEmptyField = getFirstEmptyField();
      if (firstEmptyField) {
        // Scroll to the field and focus on it
        const element = document.querySelector(`input[placeholder*="${firstEmptyField}"], input[name="${firstEmptyField}"]`);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          element.focus();
        }
      }
      return; // Stop submission if validation fails
    }

    try {
      // Only submit if validation passes
      await signup({ 
        name, 
        surname, 
        username,
        password, 
        afm, 
        role,
        onSuccess: () => {
          // Automatically log the user in after successful account creation
          login({
            username: username.trim(),
            password: password.trim()
          });
          // Navigation will be handled by the login function in AuthContext
        }
      });
    } catch (error) {
      const message = error?.message || 'Failed to create account. Please try again.';
      const isUsernameConflict = error?.status === 409 || /username.*exist/i.test(message);

      if (isUsernameConflict) {
        setFormErrors(prev => ({ 
          ...prev, 
          username: 'Username already exists. Please choose a different username.' 
        }));
        setGeneralError('Username already exists. Please choose a different username.');
        toast({
          title: 'Username unavailable',
          description: 'Please choose a different username.',
          status: 'error',
          duration: 5000,
          isClosable: true,
          position: 'top'
        });
        return;
      }

      console.error('Signup failed:', error);
      setGeneralError(message);
      toast({
        title: 'Could not create account',
        description: message,
        status: 'error',
        duration: 5000,
        isClosable: true,
        position: 'top'
      });
    }
  };

  const getFirstEmptyField = () => {
    if (!name.trim()) return "first name";
    if (!surname.trim()) return "last name";
    if (!username.trim()) return "username";
    if (!password.trim()) return "password";
    if (!afm.trim()) return "AFM";
    if (!role) return "role";
    return null;
  };
  
  const handleBackToLogin = () => {
    navigate('/');
  };

  return (
    <Box 
      minH="100vh" 
      bg={bgColor}
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={{ base: 4, sm: 6, md: 8 }}
      py={{ base: 2, sm: 3, md: 4 }}
    >
      <Container 
        maxW={{ base: "full", sm: "xl", md: "2xl", lg: "3xl" }}
        p={0}
      >
        <Box
          bg={cardBg}
          p={{ base: 6, sm: 8, md: 10 }}
          borderRadius="xl"
          border="1px"
          borderColor={borderColor}
          boxShadow="lg"
          mx="auto"
          maxW="800px"
          w="full"
        >
          <VStack spacing={{ base: 4, md: 6 }}>
            <Box textAlign="center" w="full">
              <Heading 
                size={{ base: "lg", md: "xl" }} 
                color="blue.600" 
                mb={2}
                fontSize={{ base: "1.75rem", md: "2.25rem" }}
              >
                Create Your Account
              </Heading>
            </Box>

            {generalError && (
              <Alert status="error" borderRadius="lg" alignItems="start">
                <AlertIcon />
                <Box>
                  <AlertTitle fontSize="sm">Could not create account</AlertTitle>
                  <Text fontSize="sm">{generalError}</Text>
                </Box>
              </Alert>
            )}

            {generalError && (
              <Alert status="error" borderRadius="lg" alignItems="start">
                <AlertIcon />
                <Box>
                  <AlertTitle fontSize="sm">Could not create account</AlertTitle>
                  <Text fontSize="sm">{generalError}</Text>
                </Box>
              </Alert>
            )}
            
            <VStack spacing={{ base: 3, md: 4 }} w="full">
              {/* First Row - Names */}
              <Stack 
                direction={{ base: "column", md: "row" }} 
                spacing={{ base: 3, md: 4 }} 
                w="full"
              >
                <FormControl isRequired flex="1">
                  <FormLabel fontSize={{ base: "sm", md: "md" }}>First Name</FormLabel>
                  <Input 
                    type="text" 
                    value={name} 
                    onChange={(e) => {
                      setName(e.target.value);
                      handleInputChange('name', e.target.value);
                    }}
                    placeholder="Enter your first name"
                    size={{ base: "md", md: "lg" }}
                    bg="gray.50"
                    autoComplete="off"
                    fontSize={{ base: "sm", md: "md" }}
                  />
                  {formErrors.name && (
                    <Text 
                      color="red.500" 
                      fontSize={{ base: "xs", md: "sm" }}
                      border="1px"
                      borderColor="red.300"
                      borderRadius="xl"
                      p={2}
                      mt={1}
                      bg="red.50"
                    >
                      {formErrors.name}
                    </Text>
                  )}
                </FormControl>

                <FormControl isRequired flex="1">
                  <FormLabel fontSize={{ base: "sm", md: "md" }}>Last Name</FormLabel>
                  <Input 
                    type="text" 
                    value={surname} 
                    onChange={(e) => {
                      setSurname(e.target.value);
                      handleInputChange('surname', e.target.value);
                    }}
                    placeholder="Enter your last name"
                    size={{ base: "md", md: "lg" }}
                    bg="gray.50"
                    autoComplete="off"
                    fontSize={{ base: "sm", md: "md" }}
                  />
                  {formErrors.surname && (
                    <Text 
                      color="red.500" 
                      fontSize={{ base: "xs", md: "sm" }}
                      border="1px"
                      borderColor="red.300"
                      borderRadius="xl"
                      p={2}
                      mt={1}
                      bg="red.50"
                    >
                      {formErrors.surname}
                    </Text>
                  )}
                </FormControl>
              </Stack>

              {/* Second Row - Username and Password */}
              <Stack 
                direction={{ base: "column", md: "row" }} 
                spacing={{ base: 3, md: 4 }} 
                w="full"
              >
                <FormControl isRequired flex="1">
                  <FormLabel fontSize={{ base: "sm", md: "md" }}>Username</FormLabel>
                  <Input 
                    type="text" 
                    value={username} 
                    onChange={(e) => {
                      setUsername(e.target.value);
                      handleInputChange('username', e.target.value);
                    }}
                    placeholder="Enter your username"
                    size={{ base: "md", md: "lg" }}
                    bg="gray.50"
                    autoComplete="off"
                    fontSize={{ base: "sm", md: "md" }}
                  />
                  {formErrors.username && (
                    <Text 
                      color="red.500" 
                      fontSize={{ base: "xs", md: "sm" }}
                      border="1px"
                      borderColor="red.300"
                      borderRadius="xl"
                      p={2}
                      mt={1}
                      bg="red.50"
                    >
                      {formErrors.username}
                    </Text>
                  )}
                </FormControl>

                <FormControl isRequired flex="1">
                  <FormLabel fontSize={{ base: "sm", md: "md" }}>Password</FormLabel>
                  {/* Hidden fake fields for autocomplete prevention */}
                  <Input 
                    type="text" 
                    style={{ display: 'none' }}
                    tabIndex="-1"
                    autoComplete="off"
                    name="fake-username"
                  />
                  <Input 
                    type="password" 
                    style={{ display: 'none' }}
                    tabIndex="-1"
                    autoComplete="off"
                    name="fake-password"
                  />
                  <Input 
                    type="password" 
                    value={password} 
                    onChange={(e) => {
                      setPassword(e.target.value);
                      handleInputChange('password', e.target.value);
                    }}
                    placeholder="Enter your password"
                    size={{ base: "md", md: "lg" }}
                    bg="gray.50"
                    autoComplete="chrome-off"
                    name="not-a-password"
                    role="presentation"
                    data-lpignore="true"
                    data-form-type="other"
                    data-1p-ignore="true"
                    spellCheck="false"
                    autoCapitalize="off"
                    autoCorrect="off"
                    fontSize={{ base: "sm", md: "md" }}
                  />
                  {formErrors.password && (
                    <Text 
                      color="red.500" 
                      fontSize={{ base: "xs", md: "sm" }}
                      border="1px"
                      borderColor="red.300"
                      borderRadius="xl"
                      p={2}
                      mt={1}
                      bg="red.50"
                    >
                      {formErrors.password}
                    </Text>
                  )}
                </FormControl>
              </Stack>

              {/* Third Row - AFM */}
              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>
                  AFM (Tax Identification Number)
                </FormLabel>
                <Input 
                  type="text" 
                  value={afm} 
                  onChange={(e) => {
                    setAfm(e.target.value);
                    handleInputChange('afm', e.target.value);
                  }}
                  placeholder="Enter your AFM"
                  size={{ base: "md", md: "lg" }}
                  bg="gray.50"
                  autoComplete="off"
                  maxW={{ base: "full", md: "400px" }}
                  fontSize={{ base: "sm", md: "md" }}
                />
                {formErrors.afm && (
                  <Text 
                    color="red.500" 
                    fontSize={{ base: "xs", md: "sm" }}
                    border="1px"
                    borderColor="red.300"
                    borderRadius="xl"
                    p={2}
                    mt={1}
                    bg="red.50"
                  >
                    {formErrors.afm}
                  </Text>
                )}
              </FormControl>

              {/* User Type Selection */}
              <FormControl isRequired>
                <FormLabel fontSize={{ base: "sm", md: "md" }}>User Type</FormLabel>
                
                <RadioGroup onChange={(value) => {
                  setRole(value);
                  handleInputChange('role', value);
                }} value={role}>
                  <Stack 
                    direction={{ base: "column", lg: "row" }} 
                    spacing={{ base: 3, md: 4 }}
                  >
                    <Box 
                      p={{ base: 3, md: 4 }} 
                      borderRadius="xl"
                      _hover={{ bg: "gray.50" }}
                      flex="1"
                    >
                      <Radio 
                        value="CONTROLLER" 
                        colorScheme="blue" 
                        mb={2}
                        size="lg"
                        _focus={{ boxShadow: 'none' }}
                      >
                        <Text 
                          fontWeight="bold" 
                          fontSize={{ base: "sm", md: "md" }}
                          border="none"
                          px={3}
                          py={1}
                        >
                          Data Controller
                        </Text>
                      </Radio>
                      <Text 
                        fontSize={{ base: "xs", md: "sm" }} 
                        color="gray.600" 
                        ml={6}
                        lineHeight="short"
                        border="1px"
                        borderColor="gray.300"
                        borderRadius="xl"
                        p={3}
                        mt={2}
                      >
                        For organizations that manage databases and want to make their data 
                        accessible through the platform. You can add databases, configure 
                        data mappings, and manage ontologies.
                      </Text>
                    </Box>

                    <Box 
                      p={{ base: 3, md: 4 }} 
                      borderRadius="xl"
                      _hover={{ bg: "gray.50" }}
                      flex="1"
                    >
                      <Radio 
                        value="SUBJECT" 
                        colorScheme="green" 
                        mb={2}
                        size="lg"
                        borderRadius="full"
                        _focus={{ boxShadow: 'none' }}
                      >
                        <Text 
                          fontWeight="bold" 
                          fontSize={{ base: "sm", md: "md" }}
                          border="none"
                          borderRadius="xl"
                          px={3}
                          py={1}
                        >
                          Data Subject
                        </Text>
                      </Radio>
                      <Text 
                        fontSize={{ base: "xs", md: "sm" }} 
                        color="gray.600" 
                        ml={6}
                        lineHeight="short"
                        border="1px"
                        borderColor="gray.300"
                        borderRadius="xl"
                        p={3}
                        mt={2}
                      >
                        For individuals who want to view and manage their personal data 
                        stored across different databases. You can search your data, 
                        control privacy settings, and manage access permissions.
                      </Text>
                    </Box>
                  </Stack>
                </RadioGroup>
                {formErrors.role && (
                  <Text 
                    color="red.500" 
                    fontSize={{ base: "xs", md: "sm" }}
                    border="1px"
                    borderColor="red.300"
                    borderRadius="xl"
                    p={2}
                    mt={1}
                    bg="red.50"
                  >
                    {formErrors.role}
                  </Text>
                )}
              </FormControl>

              <Alert status="info" size="sm" borderRadius="xl">
                <AlertIcon />
                <Text 
                  fontSize={{ base: "xs", md: "sm" }}
                  border="none"
                >
                  Your role determines which features you can access. You can only select one role per account.
                </Text>
              </Alert>
              
              <Stack 
                direction={{ base: "column", sm: "row" }} 
                spacing={{ base: 3, sm: 4 }} 
                w="full"
                pt={2}
              >
                <Button
                  colorScheme="green"
                  size={{ base: "md", md: "lg" }}
                  onClick={handleSubmit}
                  _hover={{
                    transform: "translateY(-1px)",
                    boxShadow: "lg"
                  }}
                  transition="all 0.2s"
                  flex="1"
                  fontSize={{ base: "sm", md: "md" }}
                >
                  Create Account
                </Button>
                
                <Button
                  variant="outline"
                  colorScheme="blue"
                  size={{ base: "md", md: "lg" }}
                  onClick={handleBackToLogin}
                  _hover={{
                    transform: "translateY(-1px)",
                    boxShadow: "lg"
                  }}
                  transition="all 0.2s"
                  flex="1"
                  fontSize={{ base: "sm", md: "md" }}
                >
                  Back to Login
                </Button>
              </Stack>
            </VStack>
          </VStack>
        </Box>
      </Container>
    </Box>
  );
}

export default SignUp; 