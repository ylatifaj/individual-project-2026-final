import React, { useState, useEffect, useContext } from "react";
import { 
  Box, 
  Card, 
  CardBody, 
  CardHeader, 
  Heading, 
  Flex, 
  Text, 
  Button,
  VStack,
  HStack,
  Spacer,
  Divider,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useToast,
  Spinner,
  Badge,
  Icon
} from "@chakra-ui/react";
import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  InputGroup,
  InputLeftElement,
  InputRightElement,
} from '@chakra-ui/react'
import { FiDatabase, FiServer, FiUser, FiLock, FiPlus, FiCheck, FiChevronRight } from 'react-icons/fi';

import Collection from '../components/Collection';
import { incorporateDatabase } from '../../../services/api';
import { AuthContext } from '../../../core/contexts/AuthContext';
import { EntityContext } from "../../../core/contexts/EntitiesContext";

const AddDatabase = () => {
  const { token } = useContext(AuthContext);
  const { organizationTree, organizationTreeLoading } = useContext(EntityContext);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const toast = useToast();

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.companyName?.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.organizationClass?.trim()) {
      newErrors.organizationClass = 'Organization class is required';
    }
    
    if (!formData.url?.trim()) {
      newErrors.url = 'Database URL is required';
    } else if (!isValidUrl(formData.url)) {
      newErrors.url = 'Please enter a valid URL';
    }
    
    if (!formData.dbName?.trim()) {
      newErrors.dbName = 'Database name is required';
    }
    
    if (!formData.dbUsername?.trim()) {
      newErrors.dbUsername = 'Username is required';
    }
    
    if (!formData.dbPassword?.trim()) {
      newErrors.dbPassword = 'Password is required';
    }
    
    if (!formData.dbType) {
      newErrors.dbType = 'Database type is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleRemoveCollection = (collectionIndex) => {
    if (formData.collections && formData.collections.length > collectionIndex) {
      const newCollections = [...formData.collections];
      newCollections.splice(collectionIndex, 1);
      setFormData({ ...formData, collections: newCollections });
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      toast({
        title: "Form validation failed",
        description: "Please fix the errors before submitting",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const response = await incorporateDatabase(token, formData);
      console.log(response);
      
      toast({
        title: "Database added successfully!",
        description: "Your database has been registered in the system",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      
      // Reset form
      setFormData({});
      setErrors({});
      
    } catch (error) {
      console.log(error);
      toast({
        title: "Failed to add database",
        description: error.message || 'An unexpected error occurred',
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderedCollections = [];

  // Flatten org tree to options with breadcrumb path for grouping
  const flattenTree = (nodes, path = [], acc = []) => {
    if (!nodes) return acc;
    nodes.forEach((node) => {
      const currentPath = [...path, node.name];
      acc.push({
        value: node.name,
        label: node.name,
        isLeaf: node.isLeaf,
        path: currentPath
      });
      if (node.children && node.children.length > 0) {
        flattenTree(node.children, currentPath, acc);
      }
    });
    return acc;
  };

  const orgOptions = flattenTree(organizationTree || []);
  if (formData.collections) {
    for (let i = 0; i < formData.collections.length; i++) {
      renderedCollections.push(
        <Collection 
          key={i} 
          me={formData.collections[i]} 
          data={{formData, setFormData}} 
          color="white"
          collectionIndex={i}
          onRemove={handleRemoveCollection}
        />
      );
    }
  }

  return (
    <Box className="AddDatabase" bg="gray.50" minH="100vh" py={8}>
      <Flex justify="center" align="start">
        <VStack spacing={6} width="100%" maxW="5xl">
          
          {/* Header Section */}
          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardHeader bg="green.600" color="white" borderTopRadius="xl">
              <Flex align="center">
                <Icon as={FiDatabase} boxSize={6} mr={3} />
                <VStack align="start" spacing={1}>
                  <Heading size="lg">Add New Database</Heading>
                  <Text fontSize="sm" opacity={0.9}>
                    Register your database to enable data federation and management
                  </Text>
                </VStack>
              </Flex>
            </CardHeader>
          </Card>

          {/* Database Configuration Section */}
          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardHeader>
              <Flex align="center">
                <Icon as={FiServer} boxSize={5} mr={2} />
                <Heading size="md" color="gray.700">Database Configuration</Heading>
              </Flex>
            </CardHeader>
            
            <CardBody>
              <VStack spacing={6}>
                <HStack spacing={6} width="100%">
                  <FormControl isRequired isInvalid={errors.companyName}>
                    <FormLabel color="gray.700" fontWeight="semibold">Company Name</FormLabel>
                    <Input 
                      name="companyName" 
                      value={formData.companyName || ''}
                      onChange={handleInputChange} 
                      placeholder="Enter your company name"
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                    />
                    <FormErrorMessage>{errors.companyName}</FormErrorMessage>
                  </FormControl>
                  
                  <FormControl isRequired isInvalid={errors.organizationClass}>
                    <FormLabel color="gray.700" fontWeight="semibold">Organization Class</FormLabel>
                    <Select 
                      name="organizationClass" 
                      value={formData.organizationClass || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        const opt = orgOptions.find(o => o.value === val);
                        // enforce leaf-only selection
                        if (opt && !opt.isLeaf) return;
                        handleInputChange(e);
                      }} 
                      placeholder={organizationTreeLoading ? "Loading organization classes..." : "Select organization class"}
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                      isDisabled={organizationTreeLoading}
                    >
                      {orgOptions?.map((opt) => (
                        <option key={opt.value} value={opt.value} disabled={!opt.isLeaf}>
                          {opt.path.join(' / ')}
                        </option>
                      ))}
                    </Select>
                    {formData.organizationClass && (
                      <HStack spacing={1} mt={2} color="gray.600" fontSize="sm">
                        {orgOptions.find(o => o.value === formData.organizationClass)?.path.map((p, i, arr) => (
                          <React.Fragment key={`${p}-${i}`}>
                            <Text>{p}</Text>
                            {i < arr.length - 1 && <Icon as={FiChevronRight} />}
                          </React.Fragment>
                        ))}
                      </HStack>
                    )}
                    <FormHelperText>Select the most specific schema.org organization subclass</FormHelperText>
                    <FormErrorMessage>{errors.organizationClass}</FormErrorMessage>
                  </FormControl>

                  <FormControl isRequired isInvalid={errors.dbType}>
                    <FormLabel color="gray.700" fontWeight="semibold">Database Type</FormLabel>
                    <Select 
                      name="dbType" 
                      value={formData.dbType || ''}
                      onChange={handleInputChange} 
                      placeholder="Select database type"
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                    >
                      <option value="sql">SQL Database</option>
                      <option value="nosql">NoSQL Database</option>
                    </Select>
                    <FormErrorMessage>{errors.dbType}</FormErrorMessage>
                  </FormControl>
                </HStack>

                <FormControl isRequired isInvalid={errors.url}>
                  <FormLabel color="gray.700" fontWeight="semibold">Database URL</FormLabel>
                  <InputGroup>
                    <InputLeftElement>
                      <Icon as={FiServer} color="gray.400" />
                    </InputLeftElement>
                    <Input 
                      name="url" 
                      value={formData.url || ''}
                      onChange={handleInputChange} 
                      placeholder="e.g., localhost:27017"
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                    />
                  </InputGroup>
                  <FormErrorMessage>{errors.url}</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={errors.dbName}>
                  <FormLabel color="gray.700" fontWeight="semibold">Database Name</FormLabel>
                  <InputGroup>
                    <InputLeftElement>
                      <Icon as={FiDatabase} color="gray.400" />
                    </InputLeftElement>
                    <Input 
                      name="dbName" 
                      value={formData.dbName || ''}
                      onChange={handleInputChange} 
                      placeholder="Database name"
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                    />
                  </InputGroup>
                  <FormErrorMessage>{errors.dbName}</FormErrorMessage>
                </FormControl>

                <HStack spacing={6} width="100%">
                  <FormControl isRequired isInvalid={errors.dbUsername}>
                    <FormLabel color="gray.700" fontWeight="semibold">Username</FormLabel>
                    <InputGroup>
                      <InputLeftElement>
                        <Icon as={FiUser} color="gray.400" />
                      </InputLeftElement>
                      <Input 
                        name="dbUsername" 
                        value={formData.dbUsername || ''}
                        onChange={handleInputChange} 
                        placeholder="Database username"
                        bg="white"
                        borderColor="gray.300"
                        _hover={{ borderColor: "green.400" }}
                        _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                      />
                    </InputGroup>
                    <FormErrorMessage>{errors.dbUsername}</FormErrorMessage>
                  </FormControl>
                  
                  <FormControl isRequired isInvalid={errors.dbPassword}>
                    <FormLabel color="gray.700" fontWeight="semibold">Password</FormLabel>
                    <InputGroup>
                      <InputLeftElement>
                        <Icon as={FiLock} color="gray.400" />
                      </InputLeftElement>
                      <Input 
                        type="password"
                        name="dbPassword" 
                        value={formData.dbPassword || ''}
                        onChange={handleInputChange} 
                        placeholder="Database password"
                        bg="white"
                        borderColor="gray.300"
                        _hover={{ borderColor: "green.400" }}
                        _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                      />
                    </InputGroup>
                    <FormErrorMessage>{errors.dbPassword}</FormErrorMessage>
                  </FormControl>
                </HStack>
              </VStack>
            </CardBody>
          </Card>

          {/* Collections Section */}
          {formData.collections && formData.collections.length > 0 && (
            <Card width="100%" shadow="lg" borderRadius="xl">
              <CardHeader>
                <Flex align="center" justify="space-between">
                  <Flex align="center">
                    <Icon as={FiDatabase} boxSize={5} mr={2} />
                    <Heading size="md" color="gray.700">Collections & Tables</Heading>
                    <Badge ml={2} colorScheme="green">{formData.collections.length}</Badge>
                  </Flex>
                </Flex>
              </CardHeader>
              <CardBody>
                <VStack spacing={4}>
                  {renderedCollections}
                </VStack>
              </CardBody>
            </Card>
          )}

          {/* Action Buttons */}
          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardBody>
              <HStack spacing={4} justify="center">
                <Button
                  leftIcon={<Icon as={FiPlus} />}
                  variant="outline"
                  colorScheme="green"
                  size="lg"
                  onClick={() => {
                    if(!formData.collections) {
                      setFormData({ ...formData, collections: [{}] });
                      return;
                    }
                    const newFormData = { ...formData, collections: [...formData.collections, {}] };
                    setFormData(newFormData);
                  }}
                >
                  Add Collection
                </Button>
                
                <Button
                  colorScheme="green"
                  size="lg"
                  px={8}
                  isLoading={isSubmitting}
                  loadingText="Creating Database..."
                  onClick={handleSubmit}
                  leftIcon={isSubmitting ? <Spinner size="sm" /> : <Icon as={FiCheck} />}
                >
                  Create Database
                </Button>
              </HStack>
            </CardBody>
          </Card>
          
        </VStack>
      </Flex>
    </Box>
  );
}

export default AddDatabase;
