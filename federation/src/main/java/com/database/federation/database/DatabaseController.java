package com.database.federation.database;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.HashMap;
import java.util.Arrays;
import java.util.stream.Collectors;

import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;

import com.database.federation.ontology.Ontology;
import com.database.federation.ontology.OntologyService;
import com.database.federation.utils.DatabaseForm;
import com.database.federation.configurations.RequireRole;
import com.database.federation.configurations.Protected;
import com.database.federation.user.UserRole;
import com.database.federation.dbConnector.MySQLService;
import com.database.federation.dbConnector.MongoService;
import com.database.federation.userData.UserDataGlobalFormat;

/**
 * DatabaseController handles database management operations.
 * 
 * ROLE-BASED ACCESS CONTROL:
 * - Only Data Controllers can add/manage databases
 * - Data Subjects cannot access database management endpoints
 * - Public endpoints for retrieving database info (like ontologies)
 * 
 * BUSINESS LOGIC:
 * Data Controllers represent companies/organizations that own databases
 * They need to register their databases in the system for data subjects to access
 */
@RestController
@RequestMapping("/databases")
public class DatabaseController {

  OntologyService ontologyService;
  DatabaseService databaseService;

  @Autowired
  public DatabaseController(DatabaseService databaseService, OntologyService ontologyService) {
    this.databaseService = databaseService;
    this.ontologyService = ontologyService;
  }

  /**
   * Add new database endpoint - CONTROLLER ONLY
   * 
   * ROLE RESTRICTION: Only Data Controllers can add databases
   * BUSINESS LOGIC: Controllers own databases and need to register them
   * 
   * WORKFLOW:
   * 1. Verify user is a Data Controller (via @RequireRole)
   * 2. Create DatabaseModel from form data
   * 3. Save database to MongoDB
   * 4. Generate ontology mapping for the database
   * 5. Return success response
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can add databases")
  @PostMapping
  public ResponseEntity<String> addDocument(@RequestBody DatabaseForm databaseForm, 
                                            @RequestAttribute("userAfm") String userAfm) {
    try {
      // STEP 1: Create database model from form data
      // CONTROLLER CONTEXT: Database will be associated with this controller's company
      DatabaseModel database = new DatabaseModel(databaseForm);
      
      // STEP 2: Set controller AFM for ownership tracking
      // OWNERSHIP: Track which controller created this database
      database.setOrganizationClass(databaseForm.getOrganizationClass());
      database.setControllerAfm(userAfm);
      
      // STEP 3: Save database to MongoDB
      // DATABASE CREATION: Generate unique ID and store database configuration
      database = databaseService.addDatabase(database);

      // STEP 4: Set up ontology mapping for the new database
      // ONTOLOGY INTEGRATION: Create semantic mapping for data federation
      databaseForm.setId(database.getId());
      ontologyService.mapDatabaseToOntology(databaseForm);
      
      // STEP 5: Log database creation for audit
      System.out.println("Database created by Controller (AFM: " + userAfm + "): " + database.getId());
      
      return new ResponseEntity<>("Database created successfully with ID: " + database.getId(), HttpStatus.CREATED);
    } catch (Exception e) {
      // ERROR HANDLING: Log error details for debugging
      System.err.println("Database creation failed for user " + userAfm + ": " + e.getMessage());
      return new ResponseEntity<>("Failed to add database: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**

   * FUTURE ENHANCEMENT: Filter by controller's company in Phase 2
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can view database configurations")
  @GetMapping
  public ResponseEntity<List<DatabaseModel>> getAllDatabases(@RequestAttribute("userAfm") String userAfm){
    try {
      // DATABASE QUERY: Retrieve all databases from MongoDB
      // FUTURE ENHANCEMENT: Filter by user's company/organization
      List<DatabaseModel> databases = databaseService.getAllDatabases();
      
      // AUDIT LOG: Track who accessed database list
      System.out.println("Database list accessed by Controller (AFM: " + userAfm + ")");
      
      return new ResponseEntity<>(databases, HttpStatus.OK);
    } catch (Exception e) {
      System.err.println("Failed to retrieve databases for user " + userAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get databases by organization class (schema.org subclass) - CONTROLLER ONLY
   * Used for buyer-side filtering without altering mapping logic
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can filter databases by organization")
  @GetMapping("/by-organization")
  public ResponseEntity<Object> getDatabasesByOrganization(
      @RequestParam(name = "class", required = true) String organizationClass,
      @RequestAttribute("userAfm") String userAfm) {
    try {
      if (organizationClass == null || organizationClass.trim().isEmpty()) {
        return new ResponseEntity<>("organization class is required", HttpStatus.BAD_REQUEST);
      }

      List<DatabaseModel> databases = databaseService.getDatabasesByOrganizationClass(organizationClass);
      System.out.println("Databases filtered by organization '" + organizationClass + "' requested by " + userAfm
          + " - found " + databases.size());
      return new ResponseEntity<>(databases, HttpStatus.OK);
    } catch (Exception e) {
      System.err.println("Failed to retrieve databases by organization for user " + userAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Buyer view: Get user data (respecting access control) from all databases of a given organization class.
   * This does not alter existing mapping or access control; it reuses the same pipeline as subjects,
   * but runs across matching databases for buyer-side inspection.
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can view data for purchase")
  @GetMapping("/buy-data")
  public ResponseEntity<Object> getDataForPurchase(
      @RequestParam(name = "class", required = true) String organizationClass,
      @RequestAttribute("userAfm") String buyerAfm) {
    try {
      if (organizationClass == null || organizationClass.trim().isEmpty()) {
        return new ResponseEntity<>("organization class is required", HttpStatus.BAD_REQUEST);
      }

      // Support comma-separated list for branch/descendant filtering
      List<String> orgClasses = Arrays.stream(organizationClass.split(","))
          .map(String::trim)
          .filter(s -> !s.isEmpty())
          .collect(Collectors.toList());

      List<DatabaseModel> databases = databaseService.getDatabasesByOrganizationClasses(orgClasses);
      List<Object> results = new ArrayList<>();

      for (DatabaseModel db : databases) {
        try {
          List<String> databaseUsers = new ArrayList<>();

          if (db.getDbType().equals("sql")) {
            MySQLService dbService =
                new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
            databaseUsers = dbService.getAllUsers();
          } else if (db.getDbType().equals("nosql")) {
            MongoService dbService =
                new MongoService(db.getUrl(), db.getDbName());
            databaseUsers = dbService.getAllUsers();
          }

          for (String userAfm : databaseUsers) {
            try {
              Ontology ontology =
                  new Ontology(
                      OntologyService.getNewOntologyPrefix(db.getId()),
                      "./" + db.getId() + ".owl", false);

              // Same global format as subjects
              UserDataGlobalFormat userData = ontology.getGlobalFormat();
              userData.setCompanyName(db.getCompanyName());
              userData.setDatabaseId(db.getId());

              // Map DB data to global format
              if (db.getDbType().equals("sql")) {
                MySQLService dbService =
                    new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                dbService.mapDatabaseToGlobalFormat(userData, userAfm);
              } else if (db.getDbType().equals("nosql")) {
                MongoService dbService =
                    new MongoService(db.getUrl(), db.getDbName());
                dbService.mapDatabaseToGlobalFormat(userData, userAfm);
              }

              // Apply access control (same logic as subjects)
              ontologyService.respectAccessControl(userData, db.getId());

              // Build result entry
              Map<String, Object> userResult = new HashMap<>();
              userResult.put("userAfm", userAfm);
              userResult.put("databaseId", db.getId());
              userResult.put("databaseName", db.getDbName());
              userResult.put("companyName", db.getCompanyName());
              userResult.put("organizationClass", db.getOrganizationClass());
              userResult.put("userData", userData);

              results.add(userResult);
            } catch (Exception userDataError) {
              Map<String, Object> errorResult = new HashMap<>();
              errorResult.put("userAfm", userAfm);
              errorResult.put("databaseId", db.getId());
              errorResult.put("error", "Failed to extract user data: " + userDataError.getMessage());
              errorResult.put("status", "error");
              results.add(errorResult);
            }
          }
        } catch (Exception dbError) {
          Map<String, Object> errorInfo = new HashMap<>();
          errorInfo.put("databaseId", db.getId());
          errorInfo.put("error", "Failed to process database: " + dbError.getMessage());
          errorInfo.put("status", "error");
          results.add(errorInfo);
        }
      }

      System.out.println("Buy-data request by " + buyerAfm + " for class '" + organizationClass + "' returned "
          + results.size() + " user entries");
      return new ResponseEntity<>(results, HttpStatus.OK);
    } catch (Exception e) {
      System.err.println("Failed to retrieve buy-data for user " + buyerAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get controller's own databases - CONTROLLER ONLY
   * 
   * ROLE RESTRICTION: Only Data Controllers can view their own databases
   * BUSINESS LOGIC: Controllers can see databases they created
   * OWNERSHIP: Only databases created by the authenticated controller
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can view their own databases")
  @GetMapping("/my-databases")
  public ResponseEntity<List<DatabaseModel>> getMyDatabases(@RequestAttribute("userAfm") String controllerAfm) {
    try {
      // DATABASE QUERY: Retrieve only databases created by this controller
      // OWNERSHIP: Filter by controllerAfm to ensure data isolation
      List<DatabaseModel> myDatabases = databaseService.getDatabasesByController(controllerAfm);
      
      System.out.println("My databases accessed by Controller (AFM: " + controllerAfm + ") - found " + myDatabases.size() + " databases");
      
      return new ResponseEntity<>(myDatabases, HttpStatus.OK);
    } catch (Exception e) {
      System.err.println("Failed to retrieve my databases for controller " + controllerAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  
  // Get users from controller's specific database
  
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can view users from their databases")
  @GetMapping("/{databaseId}/users")
  public ResponseEntity<Object> getDatabaseUsers(@PathVariable String databaseId, 
                                                @RequestAttribute("userAfm") String controllerAfm) {
    try {
      DatabaseModel db = databaseService.findDatabaseById(databaseId);
      if (db == null) {
        return new ResponseEntity<>("Database not found", HttpStatus.NOT_FOUND);
      }
      
      // Check if controller owns this database
      if (!controllerAfm.equals(db.getControllerAfm())) {
        System.err.println("Access denied: Controller " + controllerAfm + " tried to access database " + databaseId + " owned by " + db.getControllerAfm());
        return new ResponseEntity<>("Access denied: You can only view users from your own databases", HttpStatus.FORBIDDEN);
      }
      
      List<Object> allUsersData = new ArrayList<>();
      
      try {
        List<String> databaseUsers = new ArrayList<>();
        
        if (db.getDbType().equals("sql")) {
          MySQLService dbService = 
              new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
          databaseUsers = dbService.getAllUsers();
        } else if (db.getDbType().equals("nosql")) {
          MongoService dbService = 
              new MongoService(db.getUrl(), db.getDbName());
          databaseUsers = dbService.getAllUsers();
        }
        
        for (String userAfm : databaseUsers) {
          try {
            Ontology ontology = 
                new Ontology(
                    OntologyService.getNewOntologyPrefix(db.getId()),
                    "./" + db.getId() + ".owl", false);
            
            // Get global format for data structure (same as data subjects use)
            UserDataGlobalFormat userData = ontology.getGlobalFormat();
            userData.setCompanyName(db.getCompanyName());
            userData.setDatabaseId(db.getId());
            
            // Extract user data based on database type (same as data subjects use)
            if (db.getDbType().equals("sql")) {
              MySQLService dbService = 
                  new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
              dbService.mapDatabaseToGlobalFormat(userData, userAfm);
            } else if (db.getDbType().equals("nosql")) {
              MongoService dbService = 
                  new MongoService(db.getUrl(), db.getDbName());
              dbService.mapDatabaseToGlobalFormat(userData, userAfm);
            }
            
            // Apply access control and privacy rules (same as data subjects use)
            ontologyService.respectAccessControl(userData, db.getId());
            
            // Create user data result (same structure as data subjects see)
            Map<String, Object> userResult = new HashMap<>();
            userResult.put("userAfm", userAfm);
            userResult.put("databaseId", db.getId());
            userResult.put("databaseName", db.getDbName());
            userResult.put("companyName", db.getCompanyName());
            userResult.put("userData", userData);
            
            allUsersData.add(userResult);
            
          } catch (Exception userDataError) {
            System.err.println("Failed to extract data for user " + userAfm + " from database " + db.getId() + ": " + userDataError.getMessage());
            
            // Add error info for this user
            Map<String, Object> errorResult = new HashMap<>();
            errorResult.put("userAfm", userAfm);
            errorResult.put("databaseId", db.getId());
            errorResult.put("error", "Failed to extract user data: " + userDataError.getMessage());
            errorResult.put("status", "error");
            
            allUsersData.add(errorResult);
          }
        }
        
      } catch (Exception dbError) {
        System.err.println("Failed to process database " + db.getId() + ": " + dbError.getMessage());
        
        Map<String, Object> errorInfo = new HashMap<>();
        errorInfo.put("databaseId", db.getId());
        errorInfo.put("error", "Failed to process database: " + dbError.getMessage());
        errorInfo.put("status", "error");
        
        allUsersData.add(errorInfo);
      }
      
      // STEP 5: Log successful access
      System.out.println("Database users data extracted by Controller (AFM: " + controllerAfm + ") for database " + databaseId + " - found " + allUsersData.size() + " users");
      
      return new ResponseEntity<>(allUsersData, HttpStatus.OK);
      
    } catch (Exception e) {
      System.err.println("Failed to retrieve database users for database " + databaseId + " by controller " + controllerAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get users list from controller's specific database - CONTROLLER ONLY
   * 
   * ROLE RESTRICTION: Only Data Controllers can view users list from their databases
   * BUSINESS LOGIC: Controllers can see list of users in databases they created
   * OWNERSHIP: Only databases created by the authenticated controller
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can view users list from their databases")
  @GetMapping("/{databaseId}/users/list")
  public ResponseEntity<Object> getDatabaseUsersList(@PathVariable String databaseId, 
                                                    @RequestAttribute("userAfm") String controllerAfm) {
    try {
      // STEP 1: Verify database ownership
      DatabaseModel db = databaseService.findDatabaseById(databaseId);
      if (db == null) {
        return new ResponseEntity<>("Database not found", HttpStatus.NOT_FOUND);
      }
      
      // STEP 2: Check if controller owns this database
      if (!controllerAfm.equals(db.getControllerAfm())) {
        System.err.println("Access denied: Controller " + controllerAfm + " tried to access database " + databaseId + " owned by " + db.getControllerAfm());
        return new ResponseEntity<>("Access denied: You can only view users from your own databases", HttpStatus.FORBIDDEN);
      }
      
      // STEP 3: Get users list from database
      List<String> databaseUsers = new ArrayList<>();
      
      try {
        if (db.getDbType().equals("sql")) {
          MySQLService dbService = 
              new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
          databaseUsers = dbService.getAllUsers();
        } else if (db.getDbType().equals("nosql")) {
          MongoService dbService = 
              new MongoService(db.getUrl(), db.getDbName());
          databaseUsers = dbService.getAllUsers();
        }
        
        // STEP 4: Create response with users list
        Map<String, Object> response = new HashMap<>();
        response.put("databaseId", db.getId());
        response.put("databaseName", db.getDbName());
        response.put("companyName", db.getCompanyName());
        response.put("databaseType", db.getDbType());
        response.put("totalUsers", databaseUsers.size());
        response.put("users", databaseUsers);
        
        // STEP 5: Log successful access
        System.out.println("Database users list accessed by Controller (AFM: " + controllerAfm + ") for database " + databaseId + " - found " + databaseUsers.size() + " users");
        
        return new ResponseEntity<>(response, HttpStatus.OK);
        
      } catch (Exception dbError) {
        System.err.println("Failed to get users list from database " + db.getId() + ": " + dbError.getMessage());
        
        Map<String, Object> errorInfo = new HashMap<>();
        errorInfo.put("databaseId", db.getId());
        errorInfo.put("error", "Failed to get users list: " + dbError.getMessage());
        errorInfo.put("status", "error");
        
        return new ResponseEntity<>(errorInfo, HttpStatus.INTERNAL_SERVER_ERROR);
      }
      
    } catch (Exception e) {
      System.err.println("Failed to retrieve database users list for database " + databaseId + " by controller " + controllerAfm + ": " + e.getMessage());
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get database ontology endpoint - PROTECTED (any authenticated user)
   * 
   * ACCESS CONTROL: Any authenticated user can access ontologies
   * BUSINESS LOGIC: Both Controllers and Subjects need ontology information
   * - Controllers: To understand data structure during mapping
   * - Subjects: To understand how their data is organized
   */
  @Protected
  @GetMapping("/{id}/ontology")
  public ResponseEntity<Object> getOntology(@PathVariable String id, 
                                            @RequestAttribute("userAfm") String userAfm) {
    try {
      // STEP 1: Build ontology file path
      // FILE SYSTEM: Ontology files stored as {databaseId}.owl
      Path filePath = Paths.get("./ontologies/"+id+".owl").toAbsolutePath().normalize();
      Resource resource = new UrlResource(filePath.toUri());
      
      // STEP 2: Check if ontology file exists
      if (!resource.exists()) {
        System.err.println("Ontology not found for database " + id + " (requested by " + userAfm + ")");
        return new ResponseEntity<>("Ontology doesn't exist for database: " + id, HttpStatus.NOT_FOUND);
      }
      
      // STEP 3: Return ontology as XML
      // CONTENT TYPE: OWL ontologies are XML format
      System.out.println("Ontology accessed for database " + id + " by user " + userAfm);
      return ResponseEntity.ok()
          .contentType(MediaType.APPLICATION_XML)
          .body(resource);
    } catch (Exception ex) {
      System.err.println("Failed to load ontology for database " + id + ": " + ex.getMessage());
      return new ResponseEntity<>("Failed to load ontology: " + ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Test endpoint for ontology creation - CONTROLLER ONLY
   * 
   * DEVELOPMENT: Testing endpoint for ontology functionality
   * ROLE RESTRICTION: Only Controllers should test database operations
   * TODO: Remove or protect properly in production
   */
  @RequireRole(value = UserRole.CONTROLLER, message = "Only Data Controllers can test database operations")
  @PostMapping("/data/test")
  public ResponseEntity<String> saveTest(@RequestAttribute("userAfm") String userAfm) {
    try {
      // TEST FUNCTIONALITY: Create test ontology
      Ontology ont = new Ontology("123", "123.owl", true);
      ont.createOntologyFile();
      
      // AUDIT LOG: Track test operations
      System.out.println("Test ontology created by Controller (AFM: " + userAfm + ")");
      
      return new ResponseEntity<>("Test database created successfully", HttpStatus.CREATED);
    } catch (Exception e) {
      System.err.println("Test operation failed for user " + userAfm + ": " + e.getMessage());
      return new ResponseEntity<>("Failed to create test database: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}
