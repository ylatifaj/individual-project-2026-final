import React, { useContext, useState } from "react";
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
  Select,
  FormControl,
  FormLabel,
  FormHelperText,
  FormErrorMessage,
  Divider,
  Badge,
  Icon,
  useToast,
  Spinner,
} from "@chakra-ui/react";
import { FiDatabase, FiFilter, FiSearch, FiChevronRight } from "react-icons/fi";
import { AuthContext } from "../../../core/contexts/AuthContext";
import { EntityContext } from "../../../core/contexts/EntitiesContext";
import { getBuyData, getOrganizationDescendants } from "../../../services/api";
import { isDataTypeProperty } from "../../../shared/utils/helpers";
import { Badge as ChakraBadge } from "@chakra-ui/react";

const BuyData = () => {
  const { token } = useContext(AuthContext);
  const { organizationTree, organizationTreeLoading } = useContext(EntityContext);
  const [filters, setFilters] = useState([{ id: 0, value: "" }]);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState([]);
  const toast = useToast();

  const formatAccessControl = (accessControl) => {
    if (!accessControl) return null;
    // Preserve original codes; simple mapping for display if needed
    switch (accessControl) {
      case "RO":
      case "READ_ONLY":
        return "Read Only";
      case "RW":
      case "READ_WRITE":
        return "Read/Write";
      case "NA":
      case "NO_ACCESS":
        return "No Access";
      default:
        return accessControl;
    }
  };

  // Flatten tree to options with breadcrumb path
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
  const findOption = (val) => orgOptions.find(o => o.value === val);

  const handleSearch = async () => {
    const nonEmpty = filters.filter(f => f.value && f.value.trim());
    if (nonEmpty.length === 0) {
      setErrors({ organizationClass: "At least one organization class is required" });
      return;
    }
    setErrors({});
    setIsLoading(true);
    try {
      // Expand each filter: if non-leaf, include descendants; else include itself
      const expandedLists = await Promise.all(nonEmpty.map(async (f) => {
        const opt = findOption(f.value.trim());
        if (opt && !opt.isLeaf) {
          const descendants = await getOrganizationDescendants(f.value.trim());
          return descendants && descendants.length > 0 ? descendants : [f.value.trim()];
        }
        return [f.value.trim()];
      }));

      // Flatten and dedupe
      const classesParam = Array.from(new Set(expandedLists.flat())).join(",");

      const data = await getBuyData(token, classesParam);
      setResults(data || []);
      if (!data || data.length === 0) {
        toast({
          title: "No data found",
          description: "No datasets matched that organization class.",
          status: "info",
          duration: 4000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: "Search failed",
        description: error.message || "An unexpected error occurred",
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box className="BuyData" bg="gray.50" minH="100vh" py={8}>
      <Flex justify="center" align="start">
        <VStack spacing={6} width="100%" maxW="5xl">
          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardHeader bg="green.600" color="white" borderTopRadius="xl">
              <Flex align="center">
                <Icon as={FiFilter} boxSize={6} mr={3} />
                <VStack align="start" spacing={1}>
                  <Heading size="lg">Buy Data</Heading>
                  <Text fontSize="sm" opacity={0.9}>
                    Filter datasets by schema.org Organization class
                  </Text>
                </VStack>
              </Flex>
            </CardHeader>
          </Card>

          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardHeader>
              <Flex align="center">
                <Icon as={FiSearch} boxSize={5} mr={2} />
                <Heading size="md" color="gray.700">Organization Filter</Heading>
              </Flex>
            </CardHeader>
            <CardBody>
              <VStack spacing={6} width="100%" align="stretch">
                {filters.map((filter, idx) => (
                  <FormControl key={filter.id} isRequired isInvalid={errors.organizationClass && idx === 0}>
                    <FormLabel color="gray.700" fontWeight="semibold">
                      {`Organization Class ${filters.length > 1 ? `#${idx + 1}` : ""}`}
                    </FormLabel>
                    <Select
                      value={filter.value}
                      onChange={(e) => {
                        const val = e.target.value;
                        const updated = filters.map(f => f.id === filter.id ? { ...f, value: val } : f);
                        setFilters(updated);
                      }}
                      placeholder={organizationTreeLoading ? "Loading organization classes..." : "Select organization class"}
                      bg="white"
                      borderColor="gray.300"
                      _hover={{ borderColor: "green.400" }}
                      _focus={{ borderColor: "green.500", boxShadow: "0 0 0 1px #38a169" }}
                      isDisabled={organizationTreeLoading}
                    >
                      {orgOptions?.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.path.join(' / ')}
                        </option>
                      ))}
                    </Select>
                    {filter.value && (
                      <HStack spacing={1} mt={1} color="gray.600" fontSize="xs">
                        {orgOptions.find(o => o.value === filter.value)?.path.map((p, i, arr) => (
                          <React.Fragment key={`${p}-${i}`}>
                            <Text>{p}</Text>
                            {i < arr.length - 1 && <Icon as={FiChevronRight} />}
                          </React.Fragment>
                        ))}
                      </HStack>
                    )}
                    {idx === 0 && (
                      <FormHelperText>
                        Select up to 5 organization filters.
                      </FormHelperText>
                    )}
                    {idx === 0 && <FormErrorMessage>{errors.organizationClass}</FormErrorMessage>}
                  </FormControl>
                ))}

                <HStack spacing={3}>
                  <Button
                    variant="outline"
                    colorScheme="green"
                    size="sm"
                    onClick={() => {
                      if (filters.length >= 5) return;
                      const nextId = Math.max(...filters.map(f => f.id)) + 1;
                      setFilters([...filters, { id: nextId, value: "" }]);
                    }}
                    isDisabled={filters.length >= 5 || organizationTreeLoading}
                  >
                    Add filter ({filters.length}/5)
                  </Button>
                  {filters.length > 1 && (
                    <Button
                      variant="ghost"
                      colorScheme="red"
                      size="sm"
                      onClick={() => setFilters(filters.slice(0, -1))}
                    >
                      Remove last
                    </Button>
                  )}
                </HStack>

                <Button
                  colorScheme="green"
                  size="lg"
                  leftIcon={isLoading ? <Spinner size="sm" /> : <Icon as={FiSearch} />}
                  isLoading={isLoading}
                  loadingText="Searching..."
                  onClick={handleSearch}
                  alignSelf="flex-start"
                >
                  Search Datasets
                </Button>
              </VStack>
            </CardBody>
          </Card>

          <Card width="100%" shadow="lg" borderRadius="xl">
            <CardHeader>
              <Flex align="center" justify="space-between">
                <Flex align="center">
                  <Icon as={FiDatabase} boxSize={5} mr={2} />
                  <Heading size="md" color="gray.700">Matching Data </Heading>
                  <Badge ml={2} colorScheme="green" variant="subtle">
                    {results?.length || 0}
                  </Badge>
                </Flex>
              </Flex>
            </CardHeader>
            <CardBody>
              {(!results || results.length === 0) ? (
                <Text color="gray.600">No results yet. Run a search to see matching datasets.</Text>
              ) : (
                <VStack spacing={6} align="stretch">
                  {results.map((entry, idx) => {
                    if (entry.status === "error") {
                      return (
                        <Box key={`err-${idx}`} border="1px" borderColor="red.200" borderRadius="md" bg="red.50" p={4}>
                          <Text color="red.700" fontWeight="semibold">Error for database {entry.databaseId}: {entry.error}</Text>
                        </Box>
                      );
                    }

                    const userData = entry.userData;
                    const collections = userData?.collections || [];

                    const renderObjectFields = (objProp, rowId) => {
                      return objProp.fields.map((property, index) => {
                        if (isDataTypeProperty(property)) {
                          return (
                            <Box key={`cell-${property.field}-${rowId}-${index}`} className="user-data-card">
                              <VStack spacing={2} align="stretch">
                                <Text fontSize="sm" fontWeight="semibold" color="gray.500">
                                  {property.field}
                                </Text>
                                <Divider borderColor="gray.200" />
                                <Text fontSize="md" fontWeight="medium" color="gray.700">
                                  {property.value}
                                </Text>
                                {property.categoryName && (
                                  <Text fontSize="xs" color="green.600" fontWeight="semibold">
                                    Category: {property.categoryName}
                                  </Text>
                                )}
                                {(property.accessControl || property.price !== undefined && property.price !== null) && (
                                  <HStack spacing={2} align="center">
                                    {property.accessControl && (
                                      <ChakraBadge colorScheme="green" variant="subtle">
                                        {formatAccessControl(property.accessControl)}
                                      </ChakraBadge>
                                    )}
                                    {property.price !== undefined && property.price !== null && (
                                      <ChakraBadge colorScheme="purple" variant="subtle">
                                        €{Number(property.price).toFixed(2)}
                                      </ChakraBadge>
                                    )}
                                  </HStack>
                                )}
                              </VStack>
                            </Box>
                          );
                        }
                        return (
                          <Box key={`objprop-${rowId}-${index}`}>
                            {renderObjectFields(property, rowId)}
                          </Box>
                        );
                      });
                    };

                    return (
                      <Box
                        key={`${entry.databaseId}-${entry.userAfm}-${idx}`}
                        border="1px"
                        borderColor="gray.200"
                        borderRadius="md"
                        bg="white"
                        p={4}
                      >
                        <VStack align="start" spacing={2}>
                          <Heading size="sm" color="gray.700">
                            {entry.companyName || "Unknown Company"} — {entry.databaseName || entry.databaseId}
                          </Heading>
                          <Text fontSize="sm" color="gray.600">Organization: {entry.organizationClass || "N/A"}</Text>
                          <Text fontSize="sm" color="gray.600">User AFM: {entry.userAfm || "N/A"}</Text>
                        </VStack>

                        <Divider my={4} />

                        <VStack spacing={4} align="stretch">
                          {collections.map((col, cIdx) => {
                            const documents = col.documents || [];
                            return (
                              <Box key={`${entry.databaseId}-${entry.userAfm}-col-${cIdx}`} border="1px" borderColor="gray.200" borderRadius="md" p={3} bg="gray.50">
                                <Text fontSize="lg" fontWeight="semibold" textAlign="center" bg="white" p={3} borderRadius="md" border="1px solid" borderColor="gray.200">
                                  {(entry.companyName || "Company") + " - " + (col.name || "Collection")}
                                </Text>
                                <Box bg="white" p={4} borderRadius="md" border="1px solid" borderColor="gray.200" mt={3}>
                                  <VStack spacing={4} align="stretch">
                                    {documents.map((row, rowIndex) => {
                                      let rowId;
                                      row.forEach((property) => {
                                        if (property.dbField && property.dbField.endsWith("._id")) {
                                          rowId = property.value;
                                        }
                                      });
                                      if (!rowId) {
                                        row.forEach((property) => {
                                          if (property.field === "identifier" && !rowId) {
                                            rowId = property.value;
                                          }
                                        });
                                      }

                                      return (
                                        <Box key={`row-${rowId || rowIndex}-${rowIndex}`} border="1px" borderColor="gray.200" borderRadius="md" p={3}>
                                          <HStack spacing={3} align="start" wrap="wrap">
                                            {row?.map((property, propIndex) => {
                                              if (isDataTypeProperty(property)) {
                                                return (
                                                  <Box key={`data-cell-${property.field}-${rowId || rowIndex}-${propIndex}`} className="user-data-card" border="1px" borderColor="gray.200" borderRadius="md" p={3} bg="gray.50">
                                                    <VStack spacing={2} align="stretch">
                                                      <Text fontSize="sm" fontWeight="semibold" color="gray.500">
                                                        {property.field}
                                                      </Text>
                                                      <Divider borderColor="gray.200" />
                                                      <Text fontSize="md" fontWeight="medium" color="gray.700">
                                                        {property.value}
                                                      </Text>
                                                  
                                                  {(property.accessControl || (property.price !== undefined && property.price !== null)) && (
                                                    <HStack spacing={2} align="center">
                                                      {property.accessControl && (
                                                        <ChakraBadge colorScheme="green" variant="subtle">
                                                          {formatAccessControl(property.accessControl)}
                                                        </ChakraBadge>
                                                      )}
                                                      {property.price !== undefined && property.price !== null && (
                                                        <ChakraBadge colorScheme="purple" variant="subtle">
                                                          €{Number(property.price).toFixed(2)}
                                                        </ChakraBadge>
                                                      )}
                                                    </HStack>
                                                  )}
                                                    </VStack>
                                                  </Box>
                                                );
                                              }
                                              return (
                                                <Box key={`data-objprop-${property.field}-${rowId || rowIndex}-${propIndex}`}>
                                                  {renderObjectFields(property, rowId)}
                                                </Box>
                                              );
                                            })}
                                          </HStack>
                                        </Box>
                                      );
                                    })}
                                  </VStack>
                                </Box>
                              </Box>
                            );
                          })}
                        </VStack>
                      </Box>
                    );
                  })}
                </VStack>
              )}
            </CardBody>
          </Card>
        </VStack>
      </Flex>
    </Box>
  );
};

export default BuyData;

