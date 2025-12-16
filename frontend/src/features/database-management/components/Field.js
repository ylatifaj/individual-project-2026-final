import React, { useState, useEffect, useContext } from "react";
import { 
  Card, 
  CardBody, 
  CardHeader, 
  Heading, 
  Flex, 
  Text, 
  Button, 
  Checkbox,
  VStack,
  HStack,
  Badge,
  Icon,
  Divider,
  Alert,
  AlertIcon,
  IconButton,
  Spacer
} from "@chakra-ui/react";
import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  Box,
  Radio,
  RadioGroup,
  Stack,
} from '@chakra-ui/react'
import { FiType, FiLink, FiDatabase, FiPlus, FiSettings, FiTrash2 } from 'react-icons/fi';
import { default as CustomSelect } from 'react-select';
import { generateLayerColor } from "../../../shared/utils/helpers";
import { EntityContext } from "../../../core/contexts/EntitiesContext";

const Field = ({ data, me, color, className, fieldIndex, onRemove }) => {
  const { getClass } = useContext(EntityContext);
  const { formData, setFormData } = data;
  const [fieldType, setFieldType] = useState(me.fieldType || "0");
  const [checkboxValue, setCheckboxValue] = useState(false);

  useEffect(() => {
    if (me.fieldType) {
      setFieldType(me.fieldType);
    }
  }, [me.fieldType]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    me[name] = value;
    setFormData({ ...formData });
  }

  const handleRemoveNestedField = (nestedFieldIndex) => {
    if (me.fields && me.fields.length > nestedFieldIndex) {
      me.fields.splice(nestedFieldIndex, 1);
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

  const getFieldTypeIcon = (type) => {
    switch(type) {
      case "0": return FiType;
      case "1": return FiDatabase;
      case "2": return FiLink;
      default: return FiSettings;
    }
  };

  const getFieldTypeLabel = (type) => {
    switch(type) {
      case "0": return "Datatype Property";
      case "1": return "Object Property";
      case "2": return "Reference Property";
      default: return "Unknown";
    }
  };

  const getFieldTypeColor = (type) => {
    switch(type) {
      case "0": return "green";
      case "1": return "green";
      case "2": return "green";
      default: return "gray";
    }
  };

  return (
    <Card width="100%" shadow="sm" borderRadius="md" border="1px" borderColor="gray.200" bg="white">
      <CardHeader bg={`${getFieldTypeColor(fieldType)}.50`} borderTopRadius="md" py={3}>
        <Flex align="center" justify="space-between">
          <Flex align="center">
            <VStack align="start" spacing={0}>
              <Heading size="sm" color="gray.700">
                {me.name ? `Field: ${me.name}` : "Field"}
              </Heading>
              {me.meaning && (
                <Text fontSize="xs" color={`${getFieldTypeColor(fieldType)}.600`}>
                  Mapped to: {me.meaning}
                </Text>
              )}
            </VStack>
          </Flex>
          <HStack spacing={2}>
            <Badge colorScheme={getFieldTypeColor(fieldType)} variant="subtle" fontSize="xs">
              {getFieldTypeLabel(fieldType)}
            </Badge>
            {onRemove && (
              <IconButton
                icon={<Icon as={FiTrash2} />}
                size="sm"
                variant="ghost"
                colorScheme="red"
                aria-label="Remove field"
                onClick={() => onRemove(fieldIndex)}
                _hover={{ bg: "red.50" }}
                _active={{ bg: "red.100" }}
              />
            )}
          </HStack>
        </Flex>
      </CardHeader>

      <CardBody>
        <VStack spacing={5}>
          {/* Field Type Selection */}
          <FormControl>
            <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">
              <Flex align="center">
                <Icon as={FiSettings} boxSize={4} mr={2} />
                Field Type
              </Flex>
            </FormLabel>
            <RadioGroup 
              onChange={(value) => {
                setFieldType(value);
                handleInputChange({ target: { name: "fieldType", value } });
              }} 
              value={fieldType}
            >
              <Stack direction="column" spacing={2}>
                <Radio value="0" colorScheme="green">
                  <Flex align="center">
                    <Icon as={FiType} boxSize={4} mr={2} color="green.500" />
                    <Text fontSize="sm">Datatype Property</Text>
                  </Flex>
                </Radio>
                <Radio value="1" colorScheme="green">
                  <Flex align="center">
                    <Icon as={FiDatabase} boxSize={4} mr={2} color="green.500" />
                    <Text fontSize="sm">Object Property</Text>
                  </Flex>
                </Radio>
                <Radio value="2" colorScheme="green">
                  <Flex align="center">
                    <Icon as={FiLink} boxSize={4} mr={2} color="green.500" />
                    <Text fontSize="sm">Reference Property</Text>
                  </Flex>
                </Radio>
              </Stack>
            </RadioGroup>
            
            {formData.dbType === "nosql" && fieldType === "1" && (
              <Box mt={3} p={3} bg="green.50" borderRadius="md" border="1px" borderColor="green.200">
                <Checkbox 
                  isChecked={checkboxValue} 
                  onChange={(e) => setCheckboxValue(e.target.checked)}
                  colorScheme="green"
                  size="sm"
                >
                  <Text fontSize="sm" color="green.700">This object exists as a separate collection in the database</Text>
                </Checkbox>
              </Box>
            )}
          </FormControl>

          <Divider />

          {/* Reference Property Fields */}
          {fieldType === "2" && (
            <Alert status="info" borderRadius="md">
              <AlertIcon />
              <Text fontSize="sm">Configure the relationship between this field and another entity</Text>
            </Alert>
          )}

          {fieldType === "2" && (
            <VStack spacing={4} width="100%">
              <FormControl isRequired>
                <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">Field Name</FormLabel>
                <Input 
                  name="name" 
                  value={me.name || ''}
                  placeholder="Enter field name" 
                  onChange={handleInputChange}
                  bg="white"
                  borderColor="gray.300"
                  _hover={{ borderColor: "green.400" }}
                  _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">Target Class</FormLabel>
                <Input 
                  name="rangeClass" 
                  value={me.rangeClass || ''}
                  placeholder="Class this field references" 
                  onChange={handleInputChange}
                  bg="white"
                  borderColor="gray.300"
                  _hover={{ borderColor: "green.400" }}
                  _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">Foreign Key</FormLabel>
                <Input 
                  name="foreignKey" 
                  value={me.foreignKey || ''}
                  placeholder="Field in the target class" 
                  onChange={handleInputChange}
                  bg="white"
                  borderColor="gray.300"
                  _hover={{ borderColor: "green.400" }}
                  _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                />
              </FormControl>
            </VStack>
          )}

          {/* Datatype and Object Property Fields */}
          {fieldType < "2" && (
            <VStack spacing={4} width="100%">
              <FormControl isRequired>
                <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">
                  {fieldType === "0" ? 'Field Name' : 'Property Name'}
                </FormLabel>
                {fieldType === "0" ? (
                  <Input 
                    name="name" 
                    value={me.name || ''}
                    placeholder="Enter field name" 
                    onChange={handleInputChange}
                    bg="white"
                    borderColor="gray.300"
                    _hover={{ borderColor: `${getFieldTypeColor(fieldType)}.400` }}
                    _focus={{ borderColor: `${getFieldTypeColor(fieldType)}.500`, boxShadow: `0 0 0 1px var(--chakra-colors-${getFieldTypeColor(fieldType)}-500)` }}
                  />
                ) : (
                  (formData.dbType === "nosql" && fieldType === "1" && checkboxValue) ? (
                    <Input 
                      name="name" 
                      value={me.name || ''}
                      placeholder="Enter field name" 
                      onChange={handleInputChange}
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                    />
                  ) : (
                    <CustomSelect
                      value={me.name ? { value: me.name, label: me.name } : null}
                      onChange={(e) => handleInputChange({ target: { name: "name", value: e?.value } })}
                      options={getClass(className)?.properties?.map((property) => ({
                        value: property.propertyName, 
                        label: property.propertyName 
                      })) || []}
                      isClearable={true}
                      isSearchable={true}
                      placeholder="Select property"
                      styles={customSelectStyles}
                    />
                  )
                )}
              </FormControl>

              {formData.dbType === "nosql" && fieldType === "1" && checkboxValue && (
                <FormControl>
                  <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">Semantic Mapping</FormLabel>
                  <CustomSelect
                    value={me.meaning ? { value: me.meaning, label: me.meaning } : null}
                    onChange={(e) => handleInputChange({ target: { name: "meaning", value: e?.value } })}
                    options={getClass(className)?.properties?.map((property) => ({
                      value: property.propertyName, 
                      label: property.propertyName 
                    })) || []}
                    isClearable={true}
                    isSearchable={true}
                    placeholder="Select semantic meaning"
                    styles={customSelectStyles}
                  />
                </FormControl>
              )}

              <FormControl isRequired>
                <FormLabel color="gray.700" fontWeight="semibold" fontSize="sm">
                  {fieldType === "0" ? 'Semantic Meaning' : 'Range Class'}
                </FormLabel>
                <CustomSelect
                  value={fieldType === "0" 
                    ? (me.meaning ? { value: me.meaning, label: me.meaning } : null)
                    : (me.rangeClass ? { value: me.rangeClass, label: me.rangeClass } : null)
                  }
                  onChange={(e) => handleInputChange({ 
                    target: { 
                      name: fieldType === "0" ? "meaning" : "rangeClass", 
                      value: e?.value 
                    } 
                  })}
                  options={fieldType === "0" 
                    ? (getClass(className)?.properties?.map((property) => ({
                        value: property.propertyName, 
                        label: property.propertyName 
                      })) || [])
                    : (getClass(className)?.properties?.find((property) => {
                        if (formData.dbType === "nosql" && fieldType === "1" && checkboxValue) {
                          return property.propertyName === me.meaning;
                        }
                        return property.propertyName === me.name;
                      })?.range?.map((rangeClass) => ({
                        value: rangeClass, 
                        label: rangeClass 
                      })) || [])
                  }
                  isClearable={true}
                  isSearchable={true}
                  placeholder={fieldType === "0" ? "Select semantic meaning" : "Select range class"}
                  styles={customSelectStyles}
                />
                <FormHelperText fontSize="xs">
                  {fieldType === "0" 
                    ? "Map this field to a semantic property"
                    : "Specify the type of objects this property relates to"
                  }
                </FormHelperText>
              </FormControl>

              {/* Nested Fields for Object Properties */}
              {fieldType === "1" && me.fields && me.fields.length > 0 && (
                <>
                  <Divider />
                  <Box width="100%">
                    <Flex align="center" mb={3}>
                      <Icon as={FiDatabase} boxSize={4} color="green.500" mr={2} />
                      <Heading size="xs" color="gray.600">Nested Fields</Heading>
                      <Badge ml={2} colorScheme="green" variant="outline" fontSize="xs">
                        {me.fields.length}
                      </Badge>
                    </Flex>
                    <VStack spacing={3}>
                      {me.fields.map((field, i) => (
                        <Field 
                          key={i} 
                          data={{ formData, setFormData }} 
                          me={me.fields[i]} 
                          color="gray.50" 
                          className={me.rangeClass}
                          fieldIndex={i}
                          onRemove={handleRemoveNestedField}
                        />
                      ))}
                    </VStack>
                  </Box>
                </>
              )}

              {fieldType === "1" && (
                <Button 
                  leftIcon={<Icon as={FiPlus} />}
                  variant="outline"
                  colorScheme="green"
                  size="sm"
                  width="fit-content"
                  onClick={() => {
                    if (!me.fields) {
                      me.fields = [];
                    }
                    me.fields.push({});
                    setFormData({ ...formData });
                  }}
                >
                  Add Nested Field
                </Button>
              )}
            </VStack>
          )}
        </VStack>
      </CardBody>
    </Card>
  );
}

export default Field;
