import React, { useState, useEffect } from "react";
import { Table, Thead, Tbody, Tr, Th, Td } from "@chakra-ui/react";
import { Card, CardBody, CardHeader, Heading, Flex, Text, Button, VStack } from "@chakra-ui/react";
import {
  FormControl,
  FormLabel,
  FormErrorMessage,
  FormHelperText,
  Input,
  Select,
  Box,
} from '@chakra-ui/react'

import UserTable from "./UserTable";


const UserCollection = ({ data, categories }) => {
  return (
    <VStack spacing={4} align="stretch" w="100%">
      {data.collections.map((table, index) => {
        return <UserTable key={table.name || index} data={table} all={data} categories={categories} />
      })}
    </VStack>
  );
}

export default UserCollection;
