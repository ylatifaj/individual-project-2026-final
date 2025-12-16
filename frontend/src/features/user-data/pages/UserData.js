import React, { useState, useEffect, useContext } from "react";
import { Button, Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody, ModalFooter, useDisclosure, Box, List, Text, FormControl, FormLabel, Input, RadioGroup, Stack, Radio, Checkbox, Select, Flex, VStack, HStack, Spacer, IconButton, Drawer, DrawerBody, DrawerFooter, DrawerHeader, DrawerOverlay, DrawerContent, DrawerCloseButton, useDrawerDisclosure } from "@chakra-ui/react";
import { HamburgerIcon, SearchIcon, SettingsIcon, CloseIcon } from "@chakra-ui/icons";

import { getUserDataFromDb, getUserCategories, createCategory, filterUserData, getUserDatabases, getAccessControlRights } from "../../../services/api";
import Database from "../components/UserDatabase"
import { AuthContext } from "../../../core/contexts/AuthContext";
import { EntityContext } from "../../../core/contexts/EntitiesContext";
import { sortObjectsByAttribute } from "../../../shared/utils/helpers";
import { default as CustomSelect } from 'react-select';

/**
 * UserData component - Personal data viewer for DATA SUBJECTS
 * 
 * ROLE RESTRICTION: Only accessible by users with SUBJECT role
 * FUNCTIONALITY:
 * - View personal data across all databases
 * - Filter and search personal data
 * - Manage privacy categories
 * - Control data access permissions
 * 
 * REMOVED: Database management functionality (that's for CONTROLLERS)
 */
function UserData() {
  const { token } = useContext(AuthContext)
  const { entities, getClass } = useContext(EntityContext);
  const [userData, setUserData] = useState([])
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [newCategory, setNewCategory] = useState({ categoryName: "", categoryPrice: "", categoryAccessControl: "" });
  const [updatedCategory, setUpdatedCategory] = useState({ categoryName: "", categoryPrice: "", categoryAccessControl: "" });
  const [accessControlRights, setAccessControlRights] = useState([]);
  const [accessControlRightsLoading, setAccessControlRightsLoading] = useState(false);
  const { isOpen, onOpen, onClose } = useDisclosure()
  const { isOpen: isCreateOpen, onOpen: onCreateOpen, onClose: onCreateClose } = useDisclosure()
  const { isOpen: isUpdateOpen, onOpen: onUpdateOpen, onClose: onUpdateClose } = useDisclosure()
  const [filters, setFilters] = useState([{ entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false }]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // DATABASE SELECTION: Add state for database filtering functionality
  const [userDatabases, setUserDatabases] = useState([]);
  const [selectedDatabase, setSelectedDatabase] = useState(null); // null = all databases
  const [databasesLoading, setDatabasesLoading] = useState(false);
  
  // NEW: State to track if any filters have been applied
  const [hasAppliedFilters, setHasAppliedFilters] = useState(false);
  
  // NEW: State to track if "All Databases" was explicitly selected
  const [allDatabasesSelected, setAllDatabasesSelected] = useState(false);
  
  const addNewFilter = () => {
    setFilters([...filters, { entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false }]);
  };

  const removeFilter = (indexToRemove) => {
    console.log('removeFilter called with index:', indexToRemove);
    console.log('Current filters before removal:', filters);
    
    // If it's the first filter, always reset it (never completely remove it)
    if (indexToRemove === 0) {
      console.log('Resetting first filter to empty values');
      const newFilters = [...filters];
      newFilters[0] = { entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false };
      console.log('New filters after reset:', newFilters);
      setFilters(newFilters);
      return;
    }
    
    // For other filters, remove them completely
    console.log('Removing filter at index:', indexToRemove);
    const newFilters = filters.filter((_, index) => index !== indexToRemove);
    console.log('New filters after removal:', newFilters);
    setFilters(newFilters);
  };

  useEffect(() => {
    if (!isFilterOpen) {
      setFilters([{ entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false }]);
    }
  }, [isFilterOpen])

  useEffect(() => {
    // AUTHENTICATION CHECK: Ensure we have a token before making API calls
    if (!token) {
      console.warn('No authentication token found, redirecting to login');
      window.location.href = '/';
      return;
    }

    // LOADING STATE: Show loading while fetching data
    setLoading(true);
    setError(null);

    // FETCH USER DATA: Get personal data with error handling
    const fetchData = async () => {
      try {
        // LOAD ACCESS CONTROL RIGHTS: Get available rights for category creation
        setAccessControlRightsLoading(true);
        const rights = await getAccessControlRights();
        if (rights && Array.isArray(rights)) {
          setAccessControlRights(rights);
          console.log('Access control rights loaded:', rights);
        }
        setAccessControlRightsLoading(false);

        // LOAD USER DATABASES: Load databases containing user's personal data
        const databases = await getUserDatabases(token);
        if (databases && Array.isArray(databases)) {
          console.log('User databases loaded:', databases);
          setUserDatabases(databases);
        } else {
          console.warn('No databases returned or invalid format');
          setUserDatabases([]);
        }

        // CENTRALIZED CATEGORY FETCHING: Get categories once for all UserCell components
        const categories = await getUserCategories(token);
        if (categories && Array.isArray(categories)) {
          setCategories(categories);
          setSelectedCategory(categories?.[0] || null);
        } else {
          console.warn('No categories returned or invalid format');
          setCategories([]);
        }

        // Don't load all user data initially - let user choose what to see
        setUserData([]);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load initial data:', error);
        setError('Failed to load initial data. Please try refreshing the page.');
        setLoading(false);
        
        // If authentication fails, redirect to login
        if (error.status === 401) {
          localStorage.removeItem('token');
          window.location.href = '/';
        }
      }
    };

    fetchData();
  }, [token])

  const handleCategoryClick = (category) => {
    setSelectedCategory(category)
    setUpdatedCategory(category);
  }

  const handleInputChange = (event) => {
    setNewCategory({ ...newCategory, [event.target.name]: event.target.value });
  }

  const handleUpdateInputChange = (event) => {
    setUpdatedCategory({ ...updatedCategory, [event.target.name]: event.target.value });
  }

  const handleSubmit = () => {
    const newcategory = { ...newCategory };
    createCategory(token, newCategory).then(() => {
      // UPDATE CENTRALIZED CATEGORIES: Add new category to shared state
      setCategories([...categories, newcategory]);
      onCreateClose();
    });
  }

  const handleUpdate = () => {
    const updatedcategory = { ...updatedCategory };
    createCategory(token, updatedCategory).then(() => {
      // UPDATE CENTRALIZED CATEGORIES: Update existing category in shared state
      const index = categories.findIndex((cat) => cat.categoryName === updatedcategory.categoryName);
      categories[index].categoryPrice = updatedCategory.categoryPrice;
      categories[index].categoryAccessControl = updatedCategory.categoryAccessControl;
      setCategories([...categories]);
      onUpdateClose();
    });
  }

  const handleComparisonTypeChange = (index, value) => {
    const newFilters = [...filters];
    newFilters[index].comparisonType = value;
    setFilters(newFilters);
  };

  const handleFilterChange = (filter, key, value) => {
    const newFilter = { ...filter, [key]: value };
    setFilters([...filters.map((f) => f === filter ? newFilter : f)]);

  };

  const handleCheckboxChange = (filter) => {
    const newFilter = { ...filter, isDate: !filter.isDate };
    setFilters([...filters.map((f) => f === filter ? newFilter : f)]);
    console.log([...filters.map((f) => f === filter ? newFilter : f)])
  }

  const onFilterSubmit = () => {
    console.log('Submitting filter with database:', selectedDatabase);
    console.log('Filters:', filters);

    // Check for database-only filtering (specific database selected, no entities)
    const validFilters = filters.filter(filter => filter.entityName && filter.entityName.trim() !== '');
    
    if (validFilters.length === 0) {
      // Handle different cases for database-only filtering
      if (selectedDatabase) {
        // Specific database selected - show all data from that database
        console.log('Database-only filter: Showing all data from', selectedDatabase.companyName);
        setLoading(true);
        setError(null);
        setHasAppliedFilters(true);
        
        filterUserData(token, selectedDatabase.databaseId, [])
          .then((filteredData) => {
            setUserData(filteredData);
            setLoading(false);
          })
          .catch((error) => {
            console.error('Database filter search failed:', error);
            setError('Search failed. Please try again.');
            setLoading(false);
          });
        return;
      } else if (allDatabasesSelected) {
        // "All Databases" was explicitly selected - show all user data
        console.log('All Databases selected: Showing all user data');
        setLoading(true);
        setError(null);
        setHasAppliedFilters(true);
        
        getUserDataFromDb(token)
          .then((data) => {
            if (data && Array.isArray(data)) {
              data.forEach((database) => {
                sortObjectsByAttribute(database.collections, "name");
              });
              setUserData(data);
            } else {
              setUserData([]);
            }
            setLoading(false);
          })
          .catch((error) => {
            console.error('Failed to load all user data:', error);
            setError('Failed to load data. Please try again.');
            setLoading(false);
          });
        return;
      } else {
        // Nothing selected - show validation error
        setError('Please select a database or specify entity filters to search your data.');
        return;
      }
    }

    // FILTER SUBMISSION: Search specific database or all databases with entity filters
    const databaseId = selectedDatabase ? selectedDatabase.databaseId : null;
    setLoading(true);
    setError(null); // Clear any previous errors
    setHasAppliedFilters(true);
    
    filterUserData(token, databaseId, validFilters)
      .then((filteredData) => {
        setUserData(filteredData);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Filter search failed:', error);
        setError('Search failed. Please try again.');
        setLoading(false);
      });
  }

  const clearFilters = () => {
    setFilters([{ entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false }]);
    setSelectedDatabase(null);
    setAllDatabasesSelected(false);
    setHasAppliedFilters(false);
    setError(null);
    
    // Reload all data
    setLoading(true);
    getUserDataFromDb(token)
      .then((data) => {
        if (data && Array.isArray(data)) {
          data.forEach((database) => {
            sortObjectsByAttribute(database.collections, "name");
          });
          setUserData(data);
        } else {
          setUserData([]);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to reload data:', error);
        setError('Failed to reload data. Please try refreshing the page.');
        setLoading(false);
      });
  };

  // LOADING STATE: Show loading message while data is being fetched
  if (loading) {
    return (
      <div className="UserData" style={{ padding: '20px', textAlign: 'center' }}>
        <Text fontSize="lg">Loading your personal data...</Text>
      </div>
    );
  }

  // ERROR STATE: Show error message if data loading failed
  // if (error) {
  //   return (
  //     <div className="UserData" style={{ padding: '20px', textAlign: 'center' }}>
  //       <Text fontSize="lg" color="red.500">{error}</Text>
  //       <Button onClick={() => window.location.reload()} mt={4}>
  //         Retry
  //       </Button>
  //     </div>
  //   );
  // }

  return (
    <React.Fragment>
      <Flex h="calc(100vh - 70px)" bg="gray.50" overflow="hidden">
        <Box
          w="320px"
          bg="white"
          borderRight="1px solid"
          borderColor="gray.200"
          p={4}
          overflowY="auto"
          boxShadow="sm"
          flexShrink={0}
          h="100%"
        >
          <VStack spacing={4} align="stretch">
            <Box>
              <HStack mb={3}>
                <SearchIcon color="blue.500" />
                <Text fontSize="md" fontWeight="bold" color="gray.800">
                  Filter & Search
                </Text>
              </HStack>
              <Box p={2} bg="blue.50" borderRadius="md" border="1px solid" borderColor="blue.200">
                <Text fontSize="xs" color="blue.700" fontWeight="medium" mb={1}>
                  Quick Guide:
                </Text>
                <VStack align="stretch" spacing={0.5}>
                  <HStack align="flex-start" spacing={2}>
                    <Text fontSize="xs" color="blue.600" minW="4px">•</Text>
                    <Text fontSize="xs" color="blue.600">
                      <strong>Database Only:</strong> View all data from a company
                    </Text>
                  </HStack>
                  <HStack align="flex-start" spacing={2}>
                    <Text fontSize="xs" color="blue.600" minW="4px">•</Text>
                    <Text fontSize="xs" color="blue.600">
                      <strong>+ Entity:</strong> Filter by data type (e.g. "Order")
                    </Text>
                  </HStack>
                  <HStack align="flex-start" spacing={2}>
                    <Text fontSize="xs" color="blue.600" minW="4px">•</Text>
                    <Text fontSize="xs" color="blue.600">
                      <strong>+ Property:</strong> Search specific fields
                    </Text>
                  </HStack>
                </VStack>
              </Box>
            </Box>

            <Box>
              <Text mb={2} fontSize="sm" fontWeight="semibold" color="gray.700">
                Database
              </Text>
              {databasesLoading ? (
                <Text fontSize="sm" color="gray.500">Loading databases...</Text>
              ) : (
                <CustomSelect
                  value={selectedDatabase ? { 
                    value: selectedDatabase.databaseId, 
                    label: selectedDatabase.companyName 
                  } : allDatabasesSelected ? { 
                    value: 'all', 
                    label: 'All Databases' 
                  } : null}
                  onChange={(option) => {
                    if (option && option.value === 'all') {
                      setSelectedDatabase(null);
                      setAllDatabasesSelected(true);
                    } else if (option) {
                      const db = userDatabases.find(db => db.databaseId === option.value);
                      setSelectedDatabase(db);
                      setAllDatabasesSelected(false);
                    } else {
                      setSelectedDatabase(null);
                      setAllDatabasesSelected(false);
                    }
                    
                    // Reset to only one empty filter when changing databases
                    setFilters([{ entityName: '', propertyName: '', value: '', comparisonType: 'equal', isDate: false }]);
                  }}
                  options={[
                    { value: 'all', label: 'All Databases' },
                    ...userDatabases.map((db) => ({ 
                      value: db.databaseId, 
                      label: `${db.companyName} (${db.entityNames && db.entityNames.length > 0 ? db.entityNames.join(', ') : db.databaseType})` 
                    }))
                  ]}
                  isClearable={true}
                  isSearchable={true}
                  placeholder="Select Database"
                  styles={{
                    control: (base) => ({
                      ...base,
                      minHeight: '36px',
                      fontSize: '14px'
                    })
                  }}
                />
              )}
            </Box>

            <VStack spacing={3} align="stretch">
              {filters.map((filter, index) => {
                let entityOptions;
                if (selectedDatabase && selectedDatabase.entityNames && selectedDatabase.entityNames.length > 0) {
                  entityOptions = selectedDatabase.entityNames.map((entityName) => ({ 
                    value: entityName, 
                    label: entityName 
                  }));
                } else {
                  entityOptions = entities.map((entity) => ({ 
                    value: entity.className, 
                    label: entity.className 
                  }));
                }

                let propertyOptions = [];
                if (filter.entityName) {
                  const entity = getClass(filter.entityName);
                  propertyOptions = entity?.properties?.map((property) => ({ value: property.propertyName, label: property.propertyName }));
                }
                
                return (
                  <Box key={index} p={3} border="1px solid" borderColor="gray.200" borderRadius="md" bg="gray.50">
                    <HStack justify="space-between" align="center" mb={2}>
                      <Text fontSize="sm" fontWeight="semibold" color="gray.700">
                        Filter {index + 1}
                      </Text>
                      {(index > 0 || filters.length > 1) && (
                        <IconButton
                          icon={<CloseIcon />}
                          size="xs"
                          variant="ghost"
                          colorScheme="red"
                          onClick={() => removeFilter(index)}
                          aria-label={`Remove Filter ${index + 1}`}
                          _hover={{
                            bg: "red.100"
                          }}
                        />
                      )}
                    </HStack>
                    
                    <VStack spacing={2} align="stretch">
                      <Box>
                        <Text mb={2} fontSize="xs" fontWeight="medium" color="gray.600">
                          Entity <span style={{color: 'red'}}>*</span>
                        </Text>
                        <CustomSelect
                          value={filter.entityName ? { value: filter.entityName, label: filter.entityName } : undefined}
                          onChange={(e) => handleFilterChange(filter, "entityName", e?.value)}
                          options={entityOptions}
                          isClearable={true}
                          isSearchable={true}
                          placeholder="Select Entity"
                          styles={{
                            control: (base) => ({
                              ...base,
                              minHeight: '32px',
                              fontSize: '13px'
                            })
                          }}
                        />
                      </Box>
                      
                      <Box>
                        <Text mb={2} fontSize="xs" fontWeight="medium" color="gray.600">
                          Property <span style={{color: 'gray', fontSize: '10px'}}>(Optional)</span>
                        </Text>
                        <CustomSelect
                          value={filter.propertyName ? { value: filter.propertyName, label: filter.propertyName } : undefined}
                          onChange={(e) => handleFilterChange(filter, "propertyName", e?.value)}
                          options={propertyOptions}
                          isClearable={true}
                          isSearchable={true}
                          placeholder="Select Property"
                          isDisabled={!filter.entityName}
                          styles={{
                            control: (base) => ({
                              ...base,
                              minHeight: '32px',
                              fontSize: '13px'
                            })
                          }}
                        />
                      </Box>

                      {filter.propertyName && (
                        <React.Fragment>
                          <Box>
                            <Text mb={2} fontSize="xs" fontWeight="medium" color="gray.600">
                              Value
                            </Text>
                            <Input
                              type={filter.isDate ? "date" : "text"}
                              placeholder="Enter value"
                              value={filter.value || ''}
                              onChange={(e) => handleFilterChange(filter, "value", e.target.value)}
                              size="sm"
                              fontSize="13px"
                              borderColor="gray.300"
                              _hover={{ borderColor: "gray.400" }}
                              _focus={{ borderColor: "blue.500", boxShadow: "0 0 0 1px #3182ce" }}
                            />
                          </Box>
                          
                          <Box>
                            <Text mb={2} fontSize="xs" fontWeight="medium" color="gray.600">
                              Comparison
                            </Text>
                            <RadioGroup defaultValue="equal" onChange={(value) => handleComparisonTypeChange(index, value)}>
                              <Stack direction="row" spacing={4}>
                                <Radio value="bigger" size="sm">Bigger</Radio>
                                <Radio value="smaller" size="sm">Smaller</Radio>
                                <Radio value="equal" size="sm">Equal</Radio>
                              </Stack>
                            </RadioGroup>
                          </Box>
                          
                          <Checkbox
                            isChecked={filter.isDate}
                            onChange={() => handleCheckboxChange(filter)}
                            size="sm"
                          >
                            <Text fontSize="xs">Is Date</Text>
                          </Checkbox>
                        </React.Fragment>
                      )}
                    </VStack>
                  </Box>
                )
              })}
              
              <HStack spacing={2}>
                <Button onClick={addNewFilter} size="sm" variant="outline" leftIcon={<SearchIcon />} flex="1">
                  Add Filter
                </Button>
                {hasAppliedFilters && (
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearFilters}
                    flex="1"
                    colorScheme="red"
                  >
                    Clear Filters
                  </Button>
                )}
              </HStack>
            </VStack>

            <VStack spacing={2}>
              <Button 
                colorScheme="blue" 
                size="sm" 
                width="100%" 
                onClick={onFilterSubmit}
                leftIcon={<SearchIcon />}
                bg="blue.700"
                _hover={{
                  bg: "blue.800"
                }}
              >
                Search My Data
              </Button>
            </VStack>

            <Box pt={2} borderTop="1px solid" borderColor="gray.200">
              <Button 
                leftIcon={<SettingsIcon />} 
                variant="ghost" 
                size="sm" 
                width="100%" 
                onClick={onOpen}
              >
                Privacy Categories
              </Button>
            </Box>
          </VStack>
        </Box>

        <Box flex="1" display="flex" flexDirection="column" h="100%" minH="0">
          <Box p={6} overflowY="auto" flex="1" h="100%">
            {error && (
              <Box mb={6} p={4} bg="red.50" border="1px solid" borderColor="red.200" borderRadius="md">
                <Text color="red.600" fontSize="sm">{error}</Text>
              </Box>
            )}

            {loading && (
              <Box textAlign="center" py={20}>
                <Text fontSize="lg" color="gray.500">Loading your personal data...</Text>
              </Box>
            )}

            {!loading && !hasAppliedFilters && userData.length === 0 && (
              <Box textAlign="center" py={20}>
                <VStack spacing={4}>
                  <SearchIcon boxSize={12} color="gray.300" />
                  <Text fontSize="xl" fontWeight="bold" color="gray.600">
                    Welcome to Your Data Vault
                  </Text>
                  <Text fontSize="md" color="gray.500" maxW="500px">
                    Use the sidebar to filter and search through your personal data across all connected databases. 
                    Start by selecting a database or entity type to explore your information.
                  </Text>
                  <Button 
                    colorScheme="blue" 
                    variant="outline" 
                    onClick={() => {
                      setLoading(true);
                      getUserDataFromDb(token)
                        .then((data) => {
                          if (data && Array.isArray(data)) {
                            data.forEach((database) => {
                              sortObjectsByAttribute(database.collections, "name");
                            });
                            setUserData(data);
                            setHasAppliedFilters(true);
                          } else {
                            setUserData([]);
                          }
                          setLoading(false);
                        })
                        .catch((error) => {
                          console.error('Failed to load data:', error);
                          setError('Failed to load data. Please try again.');
                          setLoading(false);
                        });
                    }}
                  >
                    Show All My Data
                  </Button>
                </VStack>
              </Box>
            )}

            {!loading && userData.length > 0 && (
              <VStack spacing={6} align="stretch">
                {userData.map((database, index) => {
                  return (
                    <Database 
                      key={database.databaseId || database.companyName || index} 
                      data={database} 
                      categories={categories}
                    />
                  );
                })}
              </VStack>
            )}

            {!loading && hasAppliedFilters && userData.length === 0 && (
              <Box textAlign="center" py={20}>
                <VStack spacing={4}>
                  <SearchIcon boxSize={12} color="gray.300" />
                  <Text fontSize="lg" color="gray.500">
                    No data found matching your filters
                  </Text>
                  <Text fontSize="sm" color="gray.400">
                    Try adjusting your search criteria or clearing filters to see more results.
                  </Text>
                </VStack>
              </Box>
            )}
          </Box>
        </Box>
      </Flex>

      <Modal isOpen={isOpen} onClose={onClose}>
        <ModalOverlay />
        <ModalContent maxW="60%" minH="500px">
          <ModalHeader>Categories Management</ModalHeader>
          <ModalCloseButton />
          <ModalBody display="flex" gap={6} p={6}>
            {/* Left Side - Categories List */}
            <Box w="40%" borderRight="1px solid" borderColor="gray.200" pr={4}>
              <VStack spacing={4} align="stretch">
                <Button 
                  onClick={onCreateOpen} 
                  colorScheme="blue" 
                  size="sm"
                >
                  Create New Category
                </Button>
                
                <Box>
                  <Text fontSize="sm" fontWeight="semibold" color="gray.600" mb={3}>
                    Available Categories
                  </Text>
                  {accessControlRightsLoading ? (
                    <Box textAlign="center" py={4}>
                      <Text fontSize="sm" color="gray.500">Loading access control options...</Text>
                    </Box>
                  ) : (
                    <VStack spacing={1} align="stretch">
                      {categories.map((category, index) => (
                        <Box key={category.categoryName || index}>
                          <Box
                            py={3}
                            px={4}
                            rounded="md"
                            bg={selectedCategory?.categoryName === category.categoryName ? "blue.50" : "transparent"}
                            border="1px solid"
                            borderColor={selectedCategory?.categoryName === category.categoryName ? "blue.200" : "gray.200"}
                            _hover={{ 
                              bg: selectedCategory?.categoryName === category.categoryName ? "blue.100" : "gray.100", 
                              cursor: "pointer",
                              borderColor: "blue.300"
                            }}
                            onClick={() => handleCategoryClick(category)}
                            transition="all 0.2s"
                          >
                            <VStack spacing={1} align="stretch">
                              <Text fontWeight="medium" color="gray.700">
                                {category.categoryName}
                              </Text>
                              <Text fontSize="xs" color="gray.500">
                                {(() => {
                                  const right = accessControlRights.find(r => r.code === category.categoryAccessControl);
                                  return right ? right.displayName : category.categoryAccessControl;
                                })()}
                              </Text>
                              <Text fontSize="xs" color="gray.400">
                                Price: €{category.categoryPrice}
                              </Text>
                            </VStack>
                          </Box>
                        </Box>
                      ))}
                    </VStack>
                  )}
                </Box>
              </VStack>
            </Box>
            
            {/* Right Side - Category Details */}
            <Box w="60%" pl={4}>
              {selectedCategory ? (
                <VStack spacing={6} align="stretch">
                  <Box>
                    <Text fontSize="lg" fontWeight="bold" color="gray.700" mb={4}>
                      Category Details
                    </Text>
                  </Box>
                  
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="semibold" color="gray.600">
                      Category Name
                    </FormLabel>
                    <Input 
                      value={selectedCategory.categoryName} 
                      isReadOnly 
                      bg="gray.50"
                      border="1px solid"
                      borderColor="gray.300"
                      _focus={{ borderColor: "blue.400" }}
                    />
                  </FormControl>
                  
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="semibold" color="gray.600">
                      Price
                    </FormLabel>
                    <Input 
                      value={selectedCategory.categoryPrice} 
                      isReadOnly 
                      bg="gray.50"
                      border="1px solid"
                      borderColor="gray.300"
                      _focus={{ borderColor: "blue.400" }}
                    />
                  </FormControl>
                  
                  <FormControl>
                    <FormLabel fontSize="sm" fontWeight="semibold" color="gray.600">
                      Access Control
                    </FormLabel>
                    <Input 
                      value={(() => {
                        const right = accessControlRights.find(r => r.code === selectedCategory.categoryAccessControl);
                        return right ? right.displayName : selectedCategory.categoryAccessControl;
                      })()} 
                      isReadOnly 
                      bg="gray.50"
                      border="1px solid"
                      borderColor="gray.300"
                      _focus={{ borderColor: "blue.400" }}
                    />
                    {(() => {
                      const right = accessControlRights.find(r => r.code === selectedCategory.categoryAccessControl);
                      return right ? (
                        <Text fontSize="sm" color="gray.600" mt={1}>
                          {right.description}
                        </Text>
                      ) : null;
                    })()}
                  </FormControl>
                </VStack>
              ) : (
                <Box textAlign="center" py={12}>
                  <VStack spacing={3}>
                    <Box w={12} h={12} bg="gray.100" rounded="full" display="flex" alignItems="center" justifyContent="center">
                      <Text fontSize="xl" color="gray.400">📋</Text>
                    </Box>
                    <Text fontSize="md" color="gray.500" fontWeight="medium">
                      Select a category
                    </Text>
                    <Text fontSize="sm" color="gray.400">
                      Choose a category from the list to view its details
                    </Text>
                  </VStack>
                </Box>
              )}
            </Box>
          </ModalBody>
          <ModalFooter borderTop="1px solid" borderColor="gray.200" pt={4}>
            <HStack spacing={3}>
              <Button 
                onClick={onUpdateOpen} 
                disabled={!selectedCategory}
                colorScheme="orange"
                variant="outline"
                size="sm"
              >
                Update Selected Category
              </Button>
              <Button colorScheme="blue" onClick={onClose} size="sm">
                Close
              </Button>
            </HStack>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isCreateOpen} onClose={onCreateClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create New Category</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <form>
              <FormControl>
                <FormLabel>Category Name</FormLabel>
                <Input type="text" name="categoryName" value={newCategory.categoryName} onChange={handleInputChange} />
              </FormControl>
              <FormControl>
                <FormLabel>Category Price</FormLabel>
                <Input type="text" name="categoryPrice" value={newCategory.categoryPrice} onChange={handleInputChange} />
              </FormControl>
              <FormControl>
                <FormLabel>Access Control</FormLabel>
                <Select 
                  placeholder="Select access control right"
                  value={newCategory.categoryAccessControl}
                  onChange={(e) => {
                    const selectedRight = accessControlRights.find(right => right.code === e.target.value);
                    setNewCategory({
                      ...newCategory,
                      categoryAccessControl: selectedRight ? selectedRight.code : ""
                    });
                  }}
                  isDisabled={accessControlRightsLoading}
                >
                  {accessControlRights.map((right) => (
                    <option key={right.code} value={right.code}>
                      {right.displayName}
                    </option>
                  ))}
                </Select>
                {newCategory.categoryAccessControl && (
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    {accessControlRights.find(right => right.code === newCategory.categoryAccessControl)?.description}
                  </Text>
                )}
              </FormControl>
            </form>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={handleSubmit}>
              Submit
            </Button>
            <Button onClick={onCreateClose}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      <Modal isOpen={isUpdateOpen} onClose={onUpdateClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Update Category</ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <form>
              <FormControl>
                <FormLabel>Category Name</FormLabel>
                <Input type="text" name="categoryName" value={updatedCategory.categoryName} onChange={handleUpdateInputChange} />
              </FormControl>
              <FormControl>
                <FormLabel>Category Price</FormLabel>
                <Input type="text" name="categoryPrice" value={updatedCategory.categoryPrice} onChange={handleUpdateInputChange} />
              </FormControl>
              <FormControl>
                <FormLabel>Access Control</FormLabel>
                <Select 
                  placeholder="Select access control right"
                  value={updatedCategory.categoryAccessControl}
                  onChange={(e) => {
                    const selectedRight = accessControlRights.find(right => right.code === e.target.value);
                    setUpdatedCategory({
                      ...updatedCategory,
                      categoryAccessControl: selectedRight ? selectedRight.code : ""
                    });
                  }}
                  isDisabled={accessControlRightsLoading}
                >
                  {accessControlRights.map((right) => (
                    <option key={right.code} value={right.code}>
                      {right.displayName}
                    </option>
                  ))}
                </Select>
                {updatedCategory.categoryAccessControl && (
                  <Text fontSize="sm" color="gray.600" mt={1}>
                    {accessControlRights.find(right => right.code === updatedCategory.categoryAccessControl)?.description}
                  </Text>
                )}
              </FormControl>
            </form>
          </ModalBody>
          <ModalFooter>
            <Button colorScheme="blue" mr={3} onClick={handleUpdate}>
              Update
            </Button>
            <Button onClick={onUpdateClose}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </React.Fragment>
  );
}

export default UserData;