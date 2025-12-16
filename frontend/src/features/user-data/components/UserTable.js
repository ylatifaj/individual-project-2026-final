import React from "react";
import {
  Box,
  VStack,
  Text,
  SimpleGrid,
} from '@chakra-ui/react'

import { isDataTypeProperty, getReferenceClassProperty } from "../../../shared/utils/helpers";
import UserCell from "./UserCell";

//possibly check better if data holds any documents or not
const UserTable = ({ data, all, categories }) => {

  const privateOption = data.userData;

  const printValuesOfObjectProperty = (objProp, rowId) => {
    return objProp.fields.map((property, index) => {
      if (isDataTypeProperty(property)) {
        return <UserCell 
          key={`cell-${property.field}-${rowId}-${index}`} 
          data={property} 
          userData={privateOption} 
          rowId={rowId} 
          database={all} 
          collection={data}
          categories={categories}
        />
       
      }
      else {
        return <Box key={`objprop-nested-${rowId}-${index}`}>
          {printValuesOfObjectProperty(property, rowId)}
        </Box>
      }
    })
  }

  return (
    <VStack spacing={4} align="stretch" w="100%">
      <Text fontSize="lg" fontWeight="semibold" textAlign="center" bg="white" p={3} borderRadius="md" border="1px solid" borderColor="gray.200">
        {all.companyName} - {data.name}
      </Text>

      {/* Display data directly as cards without separate headers */}
      <Box bg="white" p={4} borderRadius="md" border="1px solid" borderColor="gray.200">
        <VStack spacing={4} align="stretch">
          {data.documents && data.documents.map((row, rowIndex) => {
            let rowId;
            // FIX: Use MongoDB _id specifically instead of any "identifier" field
            row.forEach((property) => {
              if (property.dbField && property.dbField.endsWith("._id")) {
                rowId = property.value;
              }
            });
            
            // Fallback: if no _id found, use the first identifier field
            if (!rowId) {
              row.forEach((property) => {
                if (property.field === "identifier" && !rowId) {
                  rowId = property.value;
                }
              });
            }
            
            return (
              <SimpleGrid key={`row-${rowId || rowIndex}-${rowIndex}`} columns={{ base: 1, md: 3, lg: 4, xl: 5 }} spacing={3}>
                {row?.map((property, propIndex) => {
                  if (isDataTypeProperty(property)) {
                    return <UserCell 
                      key={`data-cell-${property.field}-${rowId || rowIndex}-${propIndex}`}
                      data={property} 
                      userData={privateOption} 
                      rowId={rowId} 
                      database={all} 
                      collection={data}
                      categories={categories}
                    />
                    
                  }
                  else {
                    return <Box key={`data-objprop-${property.field}-${rowId || rowIndex}-${propIndex}`}>
                      {printValuesOfObjectProperty(property, rowId)}
                    </Box>
                  }
                })}
              </SimpleGrid>
            )
          })}
        </VStack>
      </Box>
    </VStack>
  );
}

export default UserTable;
