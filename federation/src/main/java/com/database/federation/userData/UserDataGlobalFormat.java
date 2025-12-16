package com.database.federation.userData;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.database.federation.dbConnector.DbService;
import com.database.federation.utils.DateParser;
import com.database.federation.utils.NumberParser;

public class UserDataGlobalFormat {
    public static DbService dbService = new DbService();
    private String databaseId;

    public String getDatabaseId() {
        return databaseId;
    }

    public void setDatabaseId(String databaseId) {
        this.databaseId = databaseId;
    }

    private String companyName;
    private List<Entity> collections;

    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public List<Entity> getCollections() {
        return collections;
    }

    public void setCollections(List<Entity> collections) {
        this.collections = collections;
    }

    public void applyFilters(UserDataFilter filter) {
        System.out.println("=== DEBUG: Filter received ===");
        for (EntityFilter entityFilter : filter.getEntities()) {
            System.out.println("Entity: '" + entityFilter.getName() + "', Property: '" + entityFilter.getProperty() + "', Value: '" + entityFilter.getValue() + "'");
        }
        
        // Check if this is a database-only filter (no valid entity filters)
        boolean hasValidEntityFilter = false;
        for (EntityFilter entityFilter : filter.getEntities()) {
            if (entityFilter.getName() != null && !entityFilter.getName().trim().isEmpty()) {
                hasValidEntityFilter = true;
                break;
            }
        }
        
        if (!hasValidEntityFilter) {
            System.out.println("DATABASE-ONLY FILTER: Returning all data from database");
            return;
        }
        
        List<List<Instance>> requestedDocs = new ArrayList<>();
        boolean filterDocs = false;
        boolean entityOnlyFilter = false;
        
        // Check if we have entity-only filters (entity name provided but no property/value)
        for (EntityFilter entityFilter : filter.getEntities()) {
            if (entityFilter.getName() != null && 
                (entityFilter.getProperty() == null || entityFilter.getValue() == null)) {
                entityOnlyFilter = true;
                filterDocs = true;
                
                // For entity-only filtering, collect all documents from matching entities
                for (Entity entity : collections) {
                    if (entity.getName().equals(entityFilter.getName())) {
                        for (List<Instance> document : entity.getDocuments()) {
                            if (!requestedDocs.contains(document)) {
                                requestedDocs.add(document);
                            }
                        }
                    }
                }
            }
        }
        
        //  entity + property-value filters
        if (!entityOnlyFilter) {
            for (EntityFilter entityFilter : filter.getEntities()) {
                if (entityFilter.getValue() != null) {
                    filterDocs = true;
                    for (Entity entity : collections) {
                        for (List<Instance> document : entity.getDocuments()) {
                            boolean found = false;
                            if (entity.getName().equals(entityFilter.getName())) {
                                for (Instance instance : document) {
                                    if (instance.getField() != null
                                            && instance.getField().equals(entityFilter.getProperty())) {

                                        if (entityFilter.isDate()) {
                                            System.out.println("Date filter: " + entityFilter.getValue());
                                            System.out.println("Date filter: " + instance.getValue());
                                            Instant filterDate = DateParser.parseDate(entityFilter.getValue());
                                            Instant dbDate = DateParser.parseDate(instance.getValue());
                                            System.out.println("Date: " + filterDate + " : " + dbDate);
                                            System.out.println("Forma: " + entityFilter.isBigger() + " : "
                                                    + entityFilter.isSmaller());
                                            if (filterDate != null && dbDate != null) {
                                                if (entityFilter.isBigger() && filterDate.isBefore(dbDate)) {
                                                    requestedDocs.add(document);
                                                    found = true;
                                                } else if (entityFilter.isSmaller() && dbDate.isBefore(filterDate)) {
                                                    requestedDocs.add(document);
                                                    found = true;
                                                }

                                            }
                                        } else if (!entityFilter.isBigger() && !entityFilter.isSmaller()
                                                && instance.getValue().equals(entityFilter.getValue())
                                                && !requestedDocs.contains(document)) {
                                            requestedDocs.add(document);
                                            found = true;

                                        } else {
                                            Double filterNumber = NumberParser.parseStringToDouble(entityFilter.getValue());
                                            Double dbNumber = NumberParser.parseStringToDouble(instance.getValue());
                                            if (filterNumber != null && dbNumber != null) {
                                                if (entityFilter.isBigger() && dbNumber > filterNumber) {
                                                    requestedDocs.add(document);
                                                    found = true;
                                                } else if (entityFilter.isSmaller() && dbNumber < filterNumber) {
                                                    requestedDocs.add(document);
                                                    found = true;
                                                }
                                            }
                                        }
                                    }

                                }
                            }
                            if (!found) {
                                Instance res = findObjectPropertyInstanceByRange(document, companyName, companyName);
                                if (res != null && res.getValue() != null) {
                                    if (entityFilter.isDate()) {
                                        System.out.println("Date filter: " + entityFilter.getValue());
                                        System.out.println("Date filter: " + res.getValue());
                                        Instant filterDate = DateParser.parseDate(entityFilter.getValue());
                                        Instant dbDate = DateParser.parseDate(res.getValue());
                                        System.out.println("Date: " + filterDate + " : " + dbDate);
                                        if (filterDate != null && dbDate != null) {
                                            if (entityFilter.isBigger() && filterDate.isBefore(dbDate)) {
                                                requestedDocs.add(document);
                                            } else if (entityFilter.isSmaller() && dbDate.isBefore(filterDate)) {
                                                requestedDocs.add(document);
                                            }

                                        }
                                    } else if (!entityFilter.isBigger() && !entityFilter.isSmaller()
                                            && res.getValue().equals(entityFilter.getValue())
                                            && !requestedDocs.contains(document)) {
                                        requestedDocs.add(document);

                                    } else {
                                        Double filterNumber = NumberParser.parseStringToDouble(entityFilter.getValue());
                                        Double dbNumber = NumberParser.parseStringToDouble(res.getValue());
                                        if (filterNumber != null && dbNumber != null) {
                                            if (entityFilter.isBigger() && dbNumber > filterNumber) {
                                                requestedDocs.add(document);
                                            } else if (entityFilter.isSmaller() && dbNumber < filterNumber) {
                                                requestedDocs.add(document);
                                            }
                                        }
                                    }

                                }
                            }
                        }
                    }
                }
            }
        }

        if (filterDocs) {
            if (entityOnlyFilter) {
                List<Entity> toRemove = new ArrayList<>();
                for (Entity entity : collections) {
                    List<List<Instance>> newDocs = new ArrayList<>();
                    for (List<Instance> docs : requestedDocs) {
                        if (entity.getDocuments().contains(docs)) {
                            newDocs.add(docs);
                        }
                    }
                    if (newDocs.size() > 0) {
                        entity.setDocuments(newDocs);
                    } else {
                        toRemove.add(entity);
                    }
                }
                for (Entity entity : toRemove) {
                    collections.remove(entity);
                }
            } else {
                // Original complex filtering logic for property-value filters
                List<List<Instance>> finalDocs = new ArrayList<>();
                System.out.println("Requested docs: " + requestedDocs.size());
                for (List<Instance> doc : requestedDocs) {
                    for (Instance i : doc) {
                        System.out.println(i.getField() + " : " + i.getValue());
                    }
                    List<Entity> visitedEntities = new ArrayList<>();
                    Entity parentEntity = findEntityContainingDocument(doc);
                    List<Entity> referencingEntities = dbService.getEntitiesReferencingThis(parentEntity, this);
                    for (Entity e : referencingEntities) {
                        Instance referencingInstanceTemplate = dbService.getReferencingInstance(e, parentEntity);
                        System.out.println("Referencing instance: " + referencingInstanceTemplate.getDbField());
                        for (List<Instance> document : e.getDocuments()) {
                            Instance referencingInstance = findInstanceByDbField(document,
                                    referencingInstanceTemplate.getDbField());
                            System.out.println("Referencing instance value: " + referencingInstance.getDbField() + ":"
                                    + referencingInstance.getValue());
                            Instance referenceInstance = findInstanceByDbField(doc,
                                    referencingInstance.getReferenceProperty());
                            System.out.println("Reference instance value: " + referenceInstance.getDbField() + ":"
                                    + referenceInstance.getValue());

                            if (referenceInstance.getValue().equals(referencingInstance.getValue())) {
                                finalDocs.add(document);
                            }
                        }
                    }
                    getLinkedDocumentsRecursively(doc, finalDocs, visitedEntities);
                }
                List<Entity> toRemove = new ArrayList<>();
                for (Entity entity : collections) {
                    List<List<Instance>> newDocs = new ArrayList<>();
                    for (List<Instance> docs : finalDocs) {
                        if (entity.getDocuments().contains(docs)) {
                            newDocs.add(docs);
                        }
                    }
                    if (newDocs.size() > 0) {
                        entity.setDocuments(newDocs);
                    } else {
                        toRemove.add(entity);
                    }
                }
                for (Entity entity : toRemove) {
                    collections.remove(entity);
                }
            }
        }
        
        // Automatically show only specific properties when properties are specified
        boolean hasPropertyFilters = false;
        for (EntityFilter entityFilter : filter.getEntities()) {
            if (entityFilter.getName() != null && !entityFilter.getName().trim().isEmpty() &&
                entityFilter.getProperty() != null && !entityFilter.getProperty().trim().isEmpty()) {
                hasPropertyFilters = true;
                break;
            }
        }
        
        if (hasPropertyFilters) {
            System.out.println("APPLYING AUTOMATIC PROPERTY-LEVEL FILTERING");
            applyPropertyLevelFiltering(filter);
        }

    }

    public void getLinkedDocumentsRecursively(List<Instance> doc, List<List<Instance>> finalDocs,
            List<Entity> visitedEntities) {
        if (finalDocs.contains(doc))
            return;
        finalDocs.add(doc);

        if (visitedEntities.contains(findEntityContainingDocument(doc)))
            return;

        Entity parentEntity = findEntityContainingDocument(doc);
        List<Entity> referencedEntities = dbService.getEntitiesReferencedByThis(parentEntity, this);
        for (Entity e : referencedEntities) {
            Instance referencingInstanceTemplate = dbService.getReferencingInstance(parentEntity, e);
            for (List<Instance> document : e.getDocuments()) {
                Instance referencingInstance = findInstanceByDbField(doc, referencingInstanceTemplate.getDbField());
                Instance referenceInstance = findInstanceByDbField(document,
                        referencingInstance.getReferenceProperty());
                if (referenceInstance.getValue().equals(referenceInstance.getValue())) {
                    getLinkedDocumentsRecursively(document, finalDocs, visitedEntities);
                }
            }

        }

    }

    public Instance findInstanceByDbField(List<Instance> docs, String dbField) {
        for (Instance instance : docs) {
            if (instance.getDbField() != null && instance.getDbField().equals(dbField)) {
                return instance;
            }
            if (instance.getFields() != null) {
                Instance result = findInstanceByDbField(instance.getFields(), dbField);
                if (result != null)
                    return result;
            }
        }
        return null;
    }

    public Entity findEntityContainingDocument(List<Instance> document) {
        for (Entity entity : collections) {
            for (List<Instance> doc : entity.getDocuments()) {
                if (doc.equals(document)) {
                    return entity;
                }
            }
        }
        return null;
    }

    public Instance findObjectPropertyInstanceByRange(List<Instance> docs, String rangeClass, String property) {
        for (Instance instance : docs) {
            if (instance.getRange() != null && instance.getRange().equals(rangeClass)) {
                for (Instance field : instance.getFields()) {
                    if (field.getField() != null && field.getField().equals(property)) {
                        return field;
                    }
                }
            }
            if (instance.getFields() != null) {
                Instance result = findObjectPropertyInstanceByRange(instance.getFields(), rangeClass, property);
                if (result != null)
                    return result;
            }
        }
        return null;
    }

    private void applyPropertyLevelFiltering(UserDataFilter filter) {
        // Get the list of entity names that have property filters
        Set<String> filteredEntityNames = new HashSet<>();
        for (EntityFilter entityFilter : filter.getEntities()) {
            if (entityFilter.getName() != null && !entityFilter.getName().trim().isEmpty() &&
                entityFilter.getProperty() != null && !entityFilter.getProperty().trim().isEmpty()) {
                filteredEntityNames.add(entityFilter.getName());
            }
        }
        
        System.out.println("Property filtering will be applied to entities: " + filteredEntityNames);
        
        // Remove entities that are not being property-filtered
        List<Entity> entitiesToRemove = new ArrayList<>();
        for (Entity entity : collections) {
            if (!filteredEntityNames.contains(entity.getName())) {
                System.out.println("Removing entity '" + entity.getName() + "' as it's not being property-filtered");
                entitiesToRemove.add(entity);
            }
        }
        
        for (Entity entity : entitiesToRemove) {
            collections.remove(entity);
        }
        
        // Apply property-level filtering only to remaining entities
        for (EntityFilter entityFilter : filter.getEntities()) {
            if (entityFilter.getName() != null && !entityFilter.getName().trim().isEmpty() &&
                entityFilter.getProperty() != null && !entityFilter.getProperty().trim().isEmpty()) {
                
                System.out.println("Filtering entity '" + entityFilter.getName() + "' to show only property '" + entityFilter.getProperty() + "'");
                
                // Find the entity that matches this filter
                for (Entity entity : collections) {
                    if (entity.getName().equals(entityFilter.getName())) {
                        filterEntityToSpecificProperty(entity, entityFilter.getProperty());
                    }
                }
            }
        }
    }
    
    private void filterEntityToSpecificProperty(Entity entity, String requestedProperty) {
        List<List<Instance>> filteredDocuments = new ArrayList<>();
        
        for (List<Instance> document : entity.getDocuments()) {
            List<Instance> filteredDocument = new ArrayList<>();
            
            Instance identifier = findInstanceByField(document, "identifier");
            if (identifier != null) {
                filteredDocument.add(identifier);
            }
      
            Instance requestedPropertyInstance = findInstanceByField(document, requestedProperty);
            if (requestedPropertyInstance != null) {
                filteredDocument.add(requestedPropertyInstance);
                System.out.println("Added property '" + requestedProperty + "' with value: " + requestedPropertyInstance.getValue());
            } else {
                requestedPropertyInstance = findInstanceByDbFieldPattern(document, requestedProperty);
                if (requestedPropertyInstance != null) {
                    filteredDocument.add(requestedPropertyInstance);
                    System.out.println("Added property '" + requestedProperty + "' (via db field) with value: " + requestedPropertyInstance.getValue());
                }
            }
            
            if (filteredDocument.size() > 0) {
                filteredDocuments.add(filteredDocument);
            }
        }
        
        entity.setDocuments(filteredDocuments);
        System.out.println("Filtered entity '" + entity.getName() + "' to " + filteredDocuments.size() + " documents with property '" + requestedProperty + "'");
    }
    
    private Instance findInstanceByField(List<Instance> document, String fieldName) {
        for (Instance instance : document) {
            if (instance.getField() != null && instance.getField().equals(fieldName)) {
                return instance;
            }
            // Check nested fields recursively
            if (instance.getFields() != null) {
                Instance nestedResult = findInstanceByField(instance.getFields(), fieldName);
                if (nestedResult != null) {
                    return nestedResult;
                }
            }
        }
        return null;
    }
    
    private Instance findInstanceByDbFieldPattern(List<Instance> document, String propertyName) {
        for (Instance instance : document) {
            if (instance.getDbField() != null && 
                (instance.getDbField().endsWith("." + propertyName) || 
                 instance.getDbField().equals(propertyName))) {
                return instance;
            }
            // Check nested fields recursively
            if (instance.getFields() != null) {
                Instance nestedResult = findInstanceByDbFieldPattern(instance.getFields(), propertyName);
                if (nestedResult != null) {
                    return nestedResult;
                }
            }
        }
        return null;
    }

}
