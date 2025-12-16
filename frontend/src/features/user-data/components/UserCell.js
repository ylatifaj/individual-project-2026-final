import React, { useState, useContext } from 'react';
import { Menu, MenuButton, MenuList, MenuItem, Button, useToast, Box, Text, VStack, Portal, Divider } from "@chakra-ui/react";
import { AuthContext } from '../../../core/contexts/AuthContext';
import { changeCategoryForData } from '../../../services/api';

const UserCell = ({ data, userData, rowId, database, collection, categories, fieldName }) => {
  const {token} = useContext(AuthContext)
  const [selectedOption, setSelectedOption] = useState(data.categoryName || 'Public');
  const toast = useToast();

  const updateCategoryForData = (categoryName) => {
    console.log('Changing category:', {
      collection: collection.nameInDb,
      rowId,
      property: data.dbField,
      categoryName
    });
    changeCategoryForData(token, collection.nameInDb, rowId, data.dbField, categoryName, database.databaseId).then(() => {
      setSelectedOption(categoryName);
      // console.log('Category changed to', {
      //   category: ${categoryName}});
      toast({
        title: "Category changed.",
        description: `The category has been changed to ${categoryName}.`,
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    }).catch(() => {
      toast({
        title: "An error occurred.",
        description: "The category could not be changed.",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    });
  }

  const getCategoryColor = (categoryName) => {
    return '#4a5568'; 
  };

  return (
    <Box className="user-data-card">
      <VStack spacing={3} align="stretch" h="100%">
        <Text className="card-field-name" fontSize="sm" fontWeight="semibold" color="gray.500">
          {data.field}
        </Text>
        <Divider borderColor="gray.300" />
        <Text className="card-value" fontSize="md" fontWeight="medium" flex="1" color="gray.700">
          {data.value}
        </Text>
        {userData && (
          <Menu>
            <MenuButton 
              as={Button} 
              className="card-category-button"
              size="sm"
              variant="solid"
              style={{
                backgroundColor: getCategoryColor(selectedOption),
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: '500',
                padding: '6px 12px',
                minHeight: '28px',
                textTransform: 'capitalize'
              }}
              _hover={{
                opacity: 0.9,
                transform: 'translateY(-1px)'
              }}
              _active={{
                transform: 'translateY(0px)'
              }}
            >
              {selectedOption}
            </MenuButton>
            <Portal>
              <MenuList 
                zIndex={10000} 
                bg="white" 
                border="1px solid" 
                borderColor="gray.200" 
                boxShadow="0 10px 25px rgba(0, 0, 0, 0.15)"
                borderRadius="md"
              >
                {categories.map((category, index) => (
                  <MenuItem 
                    key={category.categoryName || index} 
                    onClick={() => updateCategoryForData(category.categoryName)}
                    _hover={{ bg: "gray.100" }}
                    fontSize="sm"
                    py={2}
                  >
                    {category.categoryName}
                  </MenuItem>
                ))}
              </MenuList>
            </Portal>
          </Menu>
        )}
      </VStack>
    </Box>
  );
};

export default UserCell;