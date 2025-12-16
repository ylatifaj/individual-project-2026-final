import React, { useState, useEffect, useContext } from "react";
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Heading, 
  Flex, 
  Text, 
  Button,
  VStack,
  HStack,
  Badge,
  Icon,
  Divider,
  IconButton
} from "@chakra-ui/react";
import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  Box,
} from '@chakra-ui/react'
import { FiDatabase, FiPlus, FiTag, FiEdit, FiTrash2 } from 'react-icons/fi';
import { default as CustomSelect } from 'react-select';
import Field from './Field';
import { generateLayerColor } from "../../../shared/utils/helpers";
import { EntityContext } from "../../../core/contexts/EntitiesContext";

const Collection = ({ data, me, color, collectionIndex, onRemove }) => {
  const { entities } = useContext(EntityContext);
  console.log(entities)
  const { formData, setFormData } = data;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    me[name] = value;
    setFormData({ ...formData });
  }

  const handleRemoveField = (fieldIndex) => {
    if (me.fields && me.fields.length > fieldIndex) {
      me.fields.splice(fieldIndex, 1);
      setFormData({ ...formData });
    }
  };

  const customSelectStyles = {
    control: (provided, state) => ({
      ...provided,
      backgroundColor: 'white',
      borderColor: state.isFocused ? '#38a169' : '#d2d6dc',
      boxShadow: state.isFocused ? '0 0 0 1px #38a169' : 'none',
      '&:hover': {
        borderColor: '#68d391',
      },
      minHeight: '40px',
    }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? '#38a169' : state.isFocused ? '#f0fff4' : 'white',
      color: state.isSelected ? 'white' : '#2d3748',
      '&:hover': {
        backgroundColor: state.isSelected ? '#38a169' : '#f0fff4',
      },
    }),
    placeholder: (provided) => ({
      ...provided,
      color: '#a0aec0',
    }),
  };

  return (
    <Card width="100%" shadow="md" borderRadius="lg" border="1px" borderColor="gray.200">
      <CardHeader bg="green.50" borderTopRadius="lg">
        <Flex align="center" justify="space-between">
          <Flex align="center">
            <Icon as={FiDatabase} boxSize={5} color="green.500" mr={2} />
            <VStack align="start" spacing={0}>
              <Heading size="md" color="gray.700">
                {me.collectionName ? `Collection: ${me.collectionName}` : "Collection"}
              </Heading>
              {me.meaning && (
                <Text fontSize="sm" color="green.600">
                  Mapped to: {me.meaning}
                </Text>
              )}
            </VStack>
          </Flex>
          <HStack spacing={2}>
            {me.fields && me.fields.length > 0 && (
              <Badge colorScheme="green" variant="subtle">
                {me.fields.length} field{me.fields.length !== 1 ? 's' : ''}
              </Badge>
            )}
            {onRemove && (
              <IconButton
                icon={<Icon as={FiTrash2} />}
                size="sm"
                variant="ghost"
                colorScheme="red"
                aria-label="Remove collection"
                onClick={() => onRemove(collectionIndex)}
                _hover={{ bg: "red.50" }}
                _active={{ bg: "red.100" }}
              />
            )}
          </HStack>
        </Flex>
      </CardHeader>

      <CardBody>
        <VStack spacing={6}>
          <HStack spacing={6} width="100%" align="start">
            <FormControl isRequired>
              <FormLabel color="gray.700" fontWeight="semibold">
                <Flex align="center" minH="24px">
                  <Icon as={FiEdit} mr={2} />
                  Collection Name
                </Flex>
              </FormLabel>
              <Input 
                name="collectionName" 
                value={me.collectionName || ''}
                placeholder="Enter collection/table name" 
                onChange={handleInputChange}
                bg="white"
                borderColor="gray.300"
                _hover={{ borderColor: "green.400" }}
                _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
              />
              <FormHelperText>Name of the table or collection in your database</FormHelperText>
            </FormControl>
            
            <FormControl isRequired>
              <FormLabel color="gray.700" fontWeight="semibold">
                <Flex align="center" minH="24px">
                  <Icon as={FiTag} mr={2} />
                  Semantic Meaning
                </Flex>
              </FormLabel>
              <CustomSelect
                value={me.meaning ? { value: me.meaning, label: me.meaning } : null}
                onChange={(e) => handleInputChange({ target: { name: "meaning", value: e?.value } })}
                options={entities.map((entity) => ({
                  value: entity.className, 
                  label: entity.className 
                }))}
                isClearable={true}
                isSearchable={true}
                placeholder="Select semantic mapping"
                styles={customSelectStyles}
              />
              <FormHelperText>Map this collection to a semantic entity type</FormHelperText>
            </FormControl>
          </HStack>

          {me.fields && me.fields.length > 0 && (
            <>
              <Divider />
              <Box width="100%">
                <Flex align="center" mb={4}>
                  <Icon as={FiDatabase} boxSize={4} color="gray.500" mr={2} />
                  <Heading size="sm" color="gray.600">Fields & Properties</Heading>
                  <Badge ml={2} colorScheme="gray" variant="outline">
                    {me.fields.length}
                  </Badge>
                </Flex>
                <VStack spacing={4}>
                  {me.fields?.map((field, i) => (
                    <Field 
                      key={i} 
                      data={{ formData, setFormData }} 
                      me={me.fields[i]} 
                      color="gray.50"
                      className={me.meaning}
                      fieldIndex={i}
                      onRemove={handleRemoveField}
                    />
                  ))}
                </VStack>
              </Box>
            </>
          )}

          <Button 
            leftIcon={<Icon as={FiPlus} />}
            variant="outline"
            colorScheme="green"
            size="md"
            width="fit-content"
            onClick={() => {
              if (!me.fields) {
                me.fields = [];
              }
              me.fields.push({});
              setFormData({ ...formData });
            }}
          >
            Add Field
          </Button>
        </VStack>
      </CardBody>
    </Card>
  );
}

export default Collection;
