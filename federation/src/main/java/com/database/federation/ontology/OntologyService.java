package com.database.federation.ontology;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

import org.semanticweb.owlapi.apibinding.OWLManager;
import org.semanticweb.owlapi.model.*;

import com.database.federation.userData.CategoryForData;
import com.database.federation.userData.Entity;
import com.database.federation.userData.EntityFilter;
import com.database.federation.userData.Instance;
import com.database.federation.userData.UserDataFilter;
import com.database.federation.userData.UserDataGlobalFormat;
import com.database.federation.utils.CategoryJson;
import com.database.federation.utils.ClassWithProperties;
import com.database.federation.utils.Collection;
import com.database.federation.utils.DatabaseForm;
import com.database.federation.utils.Field;
import com.database.federation.utils.FieldType;

import org.springframework.stereotype.Service;

@Service
public class OntologyService {

  public static final String CATEGORY_ONTOLOGY_PATH = "./categories.owl";
  public static final String CATEGORY_ONTOLOGY_URL = "http://localhost:8081/ontologies/categories";
  public static final String CATEGORY_ONTOLOGY_PREFIX = "http://localhost:8081/ontologies/categories#";

  private static final String SCHEMA_ORG_URI = "https://raw.githubusercontent.com/schemaorg/schemaorg/main/data/releases/26.0/schemaorg.owl";
  private static final String SCHEMA_ORG_PREFIX = "https://schema.org/";
  private OWLOntologyManager manager;
  private Ontology schemaOrgOntology;
  private Ontology categoriesOntology;
  private static int indirections;
  
  // Thread safety for ontology reload operations
  private final Object ontologyLock = new Object();

  public OntologyService() throws Exception {
    schemaOrgOntology = new Ontology(SCHEMA_ORG_PREFIX, SCHEMA_ORG_URI);
    categoriesOntology = new Ontology(CATEGORY_ONTOLOGY_PREFIX, CATEGORY_ONTOLOGY_PATH, false);
    manager = OWLManager.createOWLOntologyManager();
  }

  /**
   * Reloads the categories ontology from file to ensure consistency between file and memory
   */
  public void reloadCategoriesOntology() throws Exception {
    synchronized (ontologyLock) {
      System.out.println("Reloading categories ontology from file...");
      try {
        // Create fresh ontology from current file
        Ontology newCategoriesOntology = new Ontology(
            CATEGORY_ONTOLOGY_PREFIX, 
            CATEGORY_ONTOLOGY_PATH, 
            false  // Load from file
        );
        
        // Replace the old in-memory ontology
        this.categoriesOntology = newCategoriesOntology;
        
        System.out.println("Categories ontology reloaded successfully");
      } catch (Exception e) {
        System.err.println("Failed to reload categories ontology: " + e.getMessage());
        throw e;
      }
    }
  }

  public static String getNewOntologyPrefix(String dbId) {
    return "http://localhost:8081/databases/" + dbId + "/ontology#";
  }

  public void mapDatabaseToOntology(DatabaseForm form) throws Exception {
    Ontology ontology = new Ontology(getNewOntologyPrefix(form.getId()), form.getId() + ".owl", true);
    indirections = 0;

    // Add import declaration to the ontology
    // OWLImportsDeclaration importSchemaDeclaration = manager.getOWLDataFactory()
    // .getOWLImportsDeclaration(IRI.create(SCHEMA_ORG_URI));

    // OWLImportsDeclaration importCategoriesDeclaration =
    // manager.getOWLDataFactory()
    // .getOWLImportsDeclaration(IRI.create(CATEGORY_ONTOLOGY_URL));

    // ontology.addImportDeclaration(importSchemaDeclaration);
    // ontology.addImportDeclaration(importCategoriesDeclaration);

    for (Collection c : form.getCollections()) {
      ontology.addSubClass(c.getCollectionName(), c.getMeaning(), schemaOrgOntology);

      for (Field f : c.getFields()) {
        mapFieldAgain(
            ontology,
            f,
            ontology.prefix + c.getCollectionName(),
            c.getCollectionName());
      }
    }

    ontology.createOntologyFile();
  }

  private void mapFieldAgain(Ontology ont, Field f, String parent, String prefix) throws Exception {
    indirections++;
    if (f.getFieldType() == FieldType.FOREIGN) {

      String propertyName = prefix + "." + f.getName();
      String foreignFieldName = f.getRangeClass() + "." + f.getForeignKey();

      ont.addRelatedObjectProperties(
          propertyName,
          foreignFieldName,
          new ArrayList<>(Arrays.asList(parent)),
          null);
    } else if (f.getFieldType() == FieldType.OBJECT_PROPERTY) {

      if (f.getMeaning() != null && !f.getMeaning().isEmpty()) {
        String propertyName = prefix + "." + f.getName();
        String tempClassName = f.getRangeClass() + "-" + indirections;
        String rangeClass = ont.prefix + f.getRangeClass() + "-" + indirections;

        schemaOrgOntology.isObjectProperty(f.getMeaning());

        String userDataReference = categoriesOntology.prefix + "UserDataReference";

        ont.addSubClass(
            tempClassName,
            f.getRangeClass(),
            schemaOrgOntology);

        ont.addSubObjectProperty(
            propertyName,
            f.getMeaning(),
            schemaOrgOntology,
            new ArrayList<>(Arrays.asList(parent)),
            new ArrayList<>(Arrays.asList(rangeClass, userDataReference)));

        for (Field field : f.getFields()) {
          mapFieldAgain(ont, field, rangeClass, prefix + "." + f.getName());
        }

      } else {

        String tempClassName = f.getRangeClass() + "-" + indirections;
        String tempPropertyName = f.getName() + "-" + indirections;
        String rangeClass = ont.prefix + f.getRangeClass() + "-" + indirections;

        ont.addSubClass(
            tempClassName,
            f.getRangeClass(),
            schemaOrgOntology);

        ont.addSubObjectProperty(
            tempPropertyName,
            f.getName(),
            schemaOrgOntology,
            new ArrayList<>(Arrays.asList(parent)),
            new ArrayList<>(Arrays.asList(rangeClass)));

        for (Field field : f.getFields()) {
          mapFieldAgain(ont, field, rangeClass, prefix);
        }
      }

    } else {

      String propertyName = prefix + "." + f.getName();

      schemaOrgOntology.isObjectProperty(f.getMeaning());

      String rangeClass = categoriesOntology.prefix + "UserDataReference";

      ont.addSubObjectProperty(
          propertyName,
          f.getMeaning(),
          schemaOrgOntology,
          new ArrayList<>(Arrays.asList(parent)),
          new ArrayList<>(Arrays.asList(rangeClass)));
      //
      // ont.addSubDataProperty(
      // propertyName,
      // f.getMeaning(),
      // schemaOrgOntology,
      // new ArrayList<>(Arrays.asList(parent)));
    }
  }

  

  public void addCategory(CategoryJson categoryInfo, String userAfm) throws Exception {
    synchronized (ontologyLock) {
      OWLDataFactory dataFactory = manager.getOWLDataFactory();

      OWLNamedIndividual personIndividual = dataFactory.getOWLNamedIndividual(IRI.create(CATEGORY_ONTOLOGY_PREFIX + userAfm));

      boolean personExists = categoriesOntology.getOntology().containsIndividualInSignature(personIndividual.getIRI());

      if (!personExists) {
        OWLClass personClass = dataFactory.getOWLClass(IRI.create(SCHEMA_ORG_PREFIX + "Person"));
        OWLClassAssertionAxiom personClassAssertion = dataFactory.getOWLClassAssertionAxiom(personClass, personIndividual);
        manager.addAxiom(categoriesOntology.getOntology(), personClassAssertion);

        OWLDataProperty taxIDProperty = dataFactory.getOWLDataProperty(IRI.create(SCHEMA_ORG_PREFIX + "taxID"));
        OWLDataPropertyAssertionAxiom identifierPropertyAssertion = dataFactory
            .getOWLDataPropertyAssertionAxiom(taxIDProperty, personIndividual, userAfm);
        manager.addAxiom(categoriesOntology.getOntology(), identifierPropertyAssertion);
      }

      String accessControlCategoryIri = CATEGORY_ONTOLOGY_PREFIX + userAfm + "."
          + categoryInfo.getCategoryName();
      OWLNamedIndividual accessControlCategoryIndividual = dataFactory
          .getOWLNamedIndividual(IRI.create(accessControlCategoryIri));
      boolean accessControlCategoryExists = categoriesOntology.getOntology()
          .containsIndividualInSignature(accessControlCategoryIndividual.getIRI());

      if (!accessControlCategoryExists) {

        OWLClass accessControlCategoryClass = dataFactory
            .getOWLClass(IRI.create(CATEGORY_ONTOLOGY_PREFIX + "AccessControlCategory"));
        OWLClassAssertionAxiom accessControlCategoryClassAssertion = dataFactory
            .getOWLClassAssertionAxiom(accessControlCategoryClass, accessControlCategoryIndividual);
        manager.addAxiom(categoriesOntology.getOntology(), accessControlCategoryClassAssertion);

        // Store full user scoped category name for unique identification
        String fullCategoryName = userAfm + "." + categoryInfo.getCategoryName();
        addDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryName", fullCategoryName,
            accessControlCategoryIndividual);
        addDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryPrice", "" + categoryInfo.getCategoryPrice(),
            accessControlCategoryIndividual);
        addDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryAccessControl",
            categoryInfo.getCategoryAccessControlCode(), accessControlCategoryIndividual);

        OWLObjectProperty creatorOfCategoryProperty = dataFactory
            .getOWLObjectProperty(IRI.create(CATEGORY_ONTOLOGY_PREFIX + "creatorOfCategory"));
        OWLObjectPropertyAssertionAxiom creatorOfCategoryPropertyAssertion = dataFactory
            .getOWLObjectPropertyAssertionAxiom(
                creatorOfCategoryProperty, personIndividual, accessControlCategoryIndividual);
        manager.addAxiom(categoriesOntology.getOntology(), creatorOfCategoryPropertyAssertion);

        System.out.println("Category added successfully with full name: " + fullCategoryName);
      } else {
        // CRITICAL FIX: Update also uses full user-scoped category name
        String fullCategoryName = userAfm + "." + categoryInfo.getCategoryName();
        updateDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryName", fullCategoryName,
            accessControlCategoryIndividual);
        updateDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryPrice",
            "" + categoryInfo.getCategoryPrice(), accessControlCategoryIndividual);
        updateDataProperty(CATEGORY_ONTOLOGY_PREFIX + "categoryAccessControl",
            categoryInfo.getCategoryAccessControlCode(), accessControlCategoryIndividual);

        System.out.println("Category properties updated successfully with full name: " + fullCategoryName);
      }
      
      // Save to file
      categoriesOntology.createOntologyFile();
      
      // Immediately reload from file to ensure consistency
      reloadCategoriesOntology();
      
      System.out.println("Category saved and ontology reloaded for immediate availability");
    }
  }

  private void addDataProperty(String propertyIri, String value, OWLNamedIndividual individual) {
    OWLDataFactory dataFactory = manager.getOWLDataFactory();
    OWLDataProperty dataProperty = dataFactory.getOWLDataProperty(IRI.create(propertyIri));
    OWLDataPropertyAssertionAxiom dataPropertyAssertion = dataFactory.getOWLDataPropertyAssertionAxiom(dataProperty,
        individual, value);
    manager.addAxiom(categoriesOntology.getOntology(), dataPropertyAssertion);
  }

  private void updateDataProperty(String propertyIri, String newValue, OWLNamedIndividual individual) {
    OWLDataFactory dataFactory = manager.getOWLDataFactory();
    OWLDataProperty dataProperty = dataFactory.getOWLDataProperty(IRI.create(propertyIri));

    Set<OWLDataPropertyAssertionAxiom> existingProperties = categoriesOntology.getOntology()
        .getDataPropertyAssertionAxioms(individual);
    for (OWLDataPropertyAssertionAxiom axiom : existingProperties) {
      if (axiom.getProperty().asOWLDataProperty().getIRI().toString().equals(dataProperty.getIRI().toString())) {
        categoriesOntology.getOntology().removeAxiom((axiom));
      }
    }

    OWLDataPropertyAssertionAxiom dataPropertyAssertion = dataFactory.getOWLDataPropertyAssertionAxiom(dataProperty,
        individual, newValue);
    manager.addAxiom(categoriesOntology.getOntology(), dataPropertyAssertion);
  }

  public List<CategoryJson> getCategories(String userAfm) {
    synchronized (ontologyLock) {
      OWLDataFactory dataFactory = OWLManager.createOWLOntologyManager().getOWLDataFactory();

    String personIri = CATEGORY_ONTOLOGY_PREFIX + userAfm;
    OWLNamedIndividual personIndividual = dataFactory.getOWLNamedIndividual(IRI.create(personIri));

    String propertyIri = CATEGORY_ONTOLOGY_PREFIX + "creatorOfCategory";
    OWLObjectProperty objectProperty = dataFactory.getOWLObjectProperty(IRI.create(propertyIri));

    Set<OWLNamedIndividual> categories = categoriesOntology.getOntology()
        .getObjectPropertyAssertionAxioms(personIndividual)
        .stream()
        .filter(axiom -> axiom.getProperty().equals(objectProperty))
        .map(OWLObjectPropertyAssertionAxiom::getObject)
        .map(individual -> (OWLNamedIndividual) individual)
        .collect(Collectors.toSet());

    for (OWLNamedIndividual category : categories) {
      System.out.println(category.getIRI());
    }

    List<CategoryJson> categoryJsons = categories.stream()
        .map(category -> {
          Set<OWLDataPropertyAssertionAxiom> properties = categoriesOntology.getOntology()
              .getDataPropertyAssertionAxioms(category);

          String fullCategoryName = properties.stream()
              .filter(axiom -> axiom.getProperty().asOWLDataProperty().getIRI().toString()
                  .equals(CATEGORY_ONTOLOGY_PREFIX + "categoryName"))
              .findFirst()
              .map(OWLDataPropertyAssertionAxiom::getObject)
              .map(OWLLiteral::getLiteral)
              .orElse(null);

          // CRITICAL FIX: Extract only the category name part for frontend display
          String categoryName = fullCategoryName;
          if (fullCategoryName != null && fullCategoryName.contains(".")) {
            String[] parts = fullCategoryName.split("\\.", 2);
            if (parts.length >= 2) {
              categoryName = parts[1]; // Extract category name after userAfm
            }
          }

          double categoryPrice = properties.stream()
              .filter(axiom -> axiom.getProperty().asOWLDataProperty().getIRI().toString()
                  .equals(CATEGORY_ONTOLOGY_PREFIX + "categoryPrice"))
              .findFirst()
              .map(OWLDataPropertyAssertionAxiom::getObject)
              .map(OWLLiteral::getLiteral)
              .map(Double::parseDouble)
              .orElse(0.0);

          String categoryAccessControl = properties.stream()
              .filter(axiom -> axiom.getProperty().asOWLDataProperty().getIRI().toString()
                  .equals(CATEGORY_ONTOLOGY_PREFIX + "categoryAccessControl"))
              .findFirst()
              .map(OWLDataPropertyAssertionAxiom::getObject)
              .map(OWLLiteral::getLiteral)
              .orElse(null);

          // Create CategoryJson and set access control from string code
          CategoryJson categoryJson = new CategoryJson(categoryName, categoryPrice, null);
          categoryJson.setCategoryAccessControlFromCode(categoryAccessControl);
          
          return categoryJson;
        })
        .collect(Collectors.toList());

    return categoryJsons;
    }
  }

  public UserDataGlobalFormat getGlobalFormat(String dbId) throws Exception {
    Ontology dbOnt = new Ontology(getNewOntologyPrefix(dbId), dbId + ".owl", false);

    UserDataGlobalFormat result = new UserDataGlobalFormat();

    return null;

  }

  public void changeAccessControlOfData(CategoryForData dataCategory, String dbId, String userAfm) throws Exception {
    synchronized (ontologyLock) {
      System.out.println("DEBUG: Received categoryName from frontend = '" + dataCategory.getCategoryName() + "'");
      System.out.println("DEBUG: User AFM = '" + userAfm + "'");
      
      Ontology dbOnt = new Ontology(getNewOntologyPrefix(dbId), dbId + ".owl", false);

      List<String> propertyDomains = dbOnt
          .getDomainClasses(dataCategory.getCollection() + "." + dataCategory.getProperty());
      String propertyDomain = propertyDomains.get(0);
      System.out.println(propertyDomain + " :: PROPERTY DOMAIN");

      List<IRI> dataReferencesInRange = dbOnt
          .getIndividualsInRangeOfObjectProperty(dataCategory.getCollection() + "." + dataCategory.getProperty());

      for (IRI iri : dataReferencesInRange) {
        System.out.println(iri + " :: Edon Ramadani nga gjilani");
      }

      List<IRI> dataReferencesWithTheGivenId = dbOnt.getInstancesWithPropertyValueFromListWithoutPrefix(
          dataReferencesInRange, categoriesOntology.prefix + "userDataIdentifier", dataCategory.getIdentifier());

      IRI dataReference = null;
      List<IRI> rangeIndividualsOfObjectProperty = dbOnt.getIndividualsInRangeOfObjectProperty(dataCategory.getCollection() + "." + dataCategory.getProperty());
      for (IRI iri : dataReferencesWithTheGivenId) {
        boolean found = false;
        System.out.println("IRI e pare: " + iri.toString());
        for(IRI otherIri : rangeIndividualsOfObjectProperty){
          System.out.println("IRI e dyte: " + otherIri.toString());
          if(iri.toString().equals(otherIri.toString())){
            dataReference = iri;
            found = true;
            break;
          }
        }
        if(found){
          break;
        }
      }

      if (dataReference == null) {
        System.out.println("Data reference with the given identifier does not exist");
        // return;
      }


      if (dataReference == null) {
        dataReference = dbOnt.createInstanceOfClassWithoutPrefix(
            this.categoriesOntology.prefix + "UserDataReference");

        dbOnt.addPropertyValueToInstanceWithoutPrefix(
            dataReference,
            categoriesOntology.prefix + "userDataEntityOrigin",
            dataCategory.getCollection());

        dbOnt.addPropertyValueToInstanceWithoutPrefix(
            dataReference,
            categoriesOntology.prefix + "userDataIdentifier",
            dataCategory.getIdentifier());

        IRI newDomainClass = dbOnt.createInstanceOfClass(propertyDomain);

        IRI domainDataProperty = dbOnt.createObjectPropertyAndLink(
            dataCategory.getCollection() + "." + dataCategory.getProperty(), newDomainClass, dataReference);
      } else {
        dbOnt.removeAxiomsWithIndividualInDomainWithoutPrefix(dataReference, categoriesOntology.prefix + "accessControl");
      }

      //Search for user-specific category using full category name
      String categoryNameFromFrontend = dataCategory.getCategoryName();
      String actualCategoryName = categoryNameFromFrontend;
      
      //If frontend sends full name (userAfm.categoryName), extract just the category part
      if (categoryNameFromFrontend.startsWith(userAfm + ".")) {
        actualCategoryName = categoryNameFromFrontend.substring((userAfm + ".").length());
      }
      
      String fullCategoryName = userAfm + "." + actualCategoryName;
      System.out.println("DEBUG: Final search string = '" + fullCategoryName + "'");
      
      IRI accessControlCategory = categoriesOntology.getInstanceOfClassWithPropertyValue(
          "AccessControlCategory",
          "categoryName",
          fullCategoryName);
      System.out.println("Category lookup result: " + accessControlCategory);
      System.out.println("Data reference: " + dataReference);
      System.out.println("Searching for category: " + fullCategoryName + " for user: " + userAfm);
      
      if (accessControlCategory == null) {
        throw new RuntimeException("Category '" + actualCategoryName + "' not found for user " + userAfm + ". Make sure the category exists and belongs to this user.");
      }
      
      IRI dataAccessProperty = dbOnt.createObjectPropertyAndLinkWithoutPrefix(
          categoriesOntology.prefix + "accessControl",
          dataReference,
          accessControlCategory);

      dbOnt.createOntologyFile();
      System.out.println("Data successfully assigned to category: " + dataCategory.getCategoryName());
    }
  }

  public void respectAccessControl(UserDataGlobalFormat userData, String dbId) throws Exception {
    Ontology dbOnt = new Ontology(getNewOntologyPrefix(dbId), dbId + ".owl", false);
    List<IRI> dataReferences = dbOnt
        .getIndividualsOfClassWithoutPrefix(categoriesOntology.prefix + "UserDataReference");

    for (IRI dataReference : dataReferences) {
      String idValue = dbOnt.getPropertyValueForIndividualWithoutPrefix(dataReference,
          categoriesOntology.prefix + "userDataIdentifier");
      String dbReference = dbOnt.getObjectPropertyWithIndividualInRange(dataReference);
      String dbCollection = dbReference.split("\\.")[0];
      IRI accessControlCategory = dbOnt.getRangeIndividualOfObjectPropertyWithoutPrefix(dataReference,
          categoriesOntology.prefix + "accessControl");
      String fullCategoryName = categoriesOntology.getPropertyValueForIndividual(accessControlCategory, "categoryName");

      // Extract only the category name for frontend display 
      String categoryName = fullCategoryName;
      if (fullCategoryName != null && fullCategoryName.contains(".")) {
        String[] parts = fullCategoryName.split("\\.", 2);
        if (parts.length >= 2) {
          categoryName = parts[1];  
        }
      }

      // Extract access control right and price from the category
      String accessControlRight = categoriesOntology.getPropertyValueForIndividual(accessControlCategory, "categoryAccessControl");
      String priceString = categoriesOntology.getPropertyValueForIndividual(accessControlCategory, "categoryPrice");
      Double price = null;
      
      // Parse price string to Double, handling potential null or invalid values
      if (priceString != null && !priceString.trim().isEmpty()) {
        try {
          price = Double.parseDouble(priceString);
        } catch (NumberFormatException e) {
          System.err.println("Failed to parse price value: " + priceString + " for category: " + fullCategoryName);
          price = 0.0; // Default to 0.0 if parsing fails
        }
      }
      
      // Log extracted values for debugging
      System.out.println("Extracted category info for " + fullCategoryName + ": " +
                        "name=" + categoryName + ", accessControl=" + accessControlRight + ", price=" + price);

      Entity entity = null;
      for (Entity e : userData.getCollections()) {
        if (e.getNameInDb().equals(dbCollection)) {
          entity = e;
          break;
        }
      }
      if (entity == null) {
        return;
      }

      for (List<Instance> documents : entity.getDocuments()) {
        Instance idInstance = getInstanceRepresentingProperty(documents, "identifier");
        if (idInstance.getValue() != null && idInstance.getValue().equals(idValue)) {
          Instance accessControlInstance = getInstanceRepresentingPropertyInDb(documents, dbReference);
          accessControlInstance.setCategoryName(categoryName);
          accessControlInstance.setAccessControl(accessControlRight);
          accessControlInstance.setPrice(price);
        }
      }

    }
  }

  private Instance getInstanceRepresentingProperty(List<Instance> documents, String property) {
    for (Instance instance : documents) {
      if (instance.getField() != null && instance.getField().equals(property)) {
        return instance;
      }
      if (instance.getFields() != null) {
        Instance result = getInstanceRepresentingProperty(instance.getFields(), property);

        if (result != null) {
          return result;
        }
      }
    }
    return null;
  }

  private Instance getInstanceRepresentingPropertyInDb(List<Instance> documents, String property) {
    for (Instance instance : documents) {
      if (instance.getDbField() != null && instance.getDbField().equals(property)) {
        return instance;
      }
      if (instance.getFields() != null) {
        Instance result = getInstanceRepresentingPropertyInDb(instance.getFields(), property);
        if (result != null) {
          return result;
        }
      }
    }
    return null;
  }

  public boolean checkFilters(UserDataFilter filter, Ontology ontology) {
    // Handle database-only filters (no entities specified)
    if (filter.getEntities() == null || filter.getEntities().isEmpty()) {
      System.out.println("Database-only filter validated: No entity restrictions");
      return true;
    }
    
    // Check if all entity filters are empty (user selected database but didn't fill entity details)
    boolean hasValidEntityFilter = false;
    for (EntityFilter filterEntity : filter.getEntities()) {
      if (filterEntity.getName() != null && !filterEntity.getName().trim().isEmpty()) {
        hasValidEntityFilter = true;
        break;
      }
    }
    
    if (!hasValidEntityFilter) {
      System.out.println("Database-only filter validated: No valid entity filters provided");
      return true;
    }
    
    // Process entity-specific filters
    for (EntityFilter filterEntity : filter.getEntities()) {
      // Skip empty entity filters
      if (filterEntity.getName() == null || filterEntity.getName().trim().isEmpty()) {
        continue;
      }
      
      IRI classIri = IRI.create(schemaOrgOntology.prefix + filterEntity.getName());
      
      // Handle entity-only filters (no property specified)
      if (filterEntity.getProperty() == null || filterEntity.getProperty().trim().isEmpty()) {
        // For entity-only filters, just check if the class exists in the ontology
        List<IRI> subClasses = ontology.getSubclasses(classIri);
        if (subClasses.isEmpty()) {
          System.out.println("Entity " + filterEntity.getName() + " not found in ontology");
          return false;
        }
        System.out.println("Entity-only filter validated: " + filterEntity.getName());
        continue; // Skip property validation for entity-only filters
      }
      
      // Handle property-based filters (original logic)
      IRI propertyIri = IRI.create(schemaOrgOntology.prefix + filterEntity.getProperty());

      boolean filterChecked = false;

      List<IRI> subClasses = ontology.getSubclasses(classIri);
      List<IRI> subProperties = ontology.getSubproperties(propertyIri);

      for(IRI subClass : subClasses){
        System.out.println(subClass + " :: Subclass");
        for(IRI subProperty : subProperties){
          System.out.println(subProperty + " :: Subproperty");
          if(ontology.isClassInPropertyDomain(subClass, subProperty)){
            filterChecked = true;
          }
        }
      }
      if(!filterChecked) return false;

    }
    return true;
  }

  public List<ClassWithProperties> getSchemaClassesAndProperties() throws Exception{
    return schemaOrgOntology.getAllClassesAndProperties();
  }

  /**
   * Returns all subclasses of schema.org Organization (including nested levels).
   */
  public List<String> getOrganizationSubclasses() throws Exception {
    IRI organizationClass = IRI.create(SCHEMA_ORG_PREFIX + "Organization");
    Set<String> classNames = new HashSet<>();

    // Include the base class so callers can choose the broad category
    classNames.add("Organization");
    collectSubclassesRecursive(organizationClass, classNames);

    return classNames.stream()
        .sorted()
        .collect(Collectors.toList());
  }

  private void collectSubclassesRecursive(IRI parentClass, Set<String> accumulator) throws Exception {
    List<IRI> directSubclasses = schemaOrgOntology.getSubclasses(parentClass);
    for (IRI subclassIri : directSubclasses) {
      String iriString = subclassIri.toString();
      if (!iriString.startsWith(SCHEMA_ORG_PREFIX)) {
        continue;
      }

      String localName = iriString.substring(SCHEMA_ORG_PREFIX.length());
      if (accumulator.add(localName)) {
        collectSubclassesRecursive(subclassIri, accumulator);
      }
    }
  }

  /**
   * Returns a tree of Organization subclasses with children and leaf info.
   */
  public List<Map<String, Object>> getOrganizationTree() throws Exception {
    IRI organizationClass = IRI.create(SCHEMA_ORG_PREFIX + "Organization");
    return buildTree(organizationClass);
  }

  private List<Map<String, Object>> buildTree(IRI parentClass) throws Exception {
    List<Map<String, Object>> nodes = new ArrayList<>();
    List<IRI> children = schemaOrgOntology.getSubclasses(parentClass);
    for (IRI child : children) {
      String iri = child.toString();
      if (!iri.startsWith(SCHEMA_ORG_PREFIX)) continue;
      String name = iri.substring(SCHEMA_ORG_PREFIX.length());
      List<Map<String, Object>> childNodes = buildTree(child);
      Map<String, Object> node = new HashMap<>();
      node.put("name", name);
      node.put("children", childNodes);
      node.put("isLeaf", childNodes.isEmpty());
      nodes.add(node);
    }
    return nodes;
  }

  /**
   * Returns a flat list of descendants (including the class itself) for the given Organization subclass.
   */
  public List<String> getOrganizationDescendants(String className) throws Exception {
    if (className == null || className.trim().isEmpty()) return new ArrayList<>();
    IRI target = IRI.create(SCHEMA_ORG_PREFIX + className.trim());
    Set<String> acc = new HashSet<>();
    acc.add(className.trim());
    collectSubclassesRecursive(target, acc);
    return acc.stream().sorted().collect(Collectors.toList());
  }
}
