package com.database.federation.userData;

import java.util.ArrayList;
import java.util.List;

import javax.xml.crypto.Data;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.database.federation.configurations.Protected;
import com.database.federation.configurations.RequireRole;
import com.database.federation.database.DatabaseModel;
import com.database.federation.database.DatabaseService;
import com.database.federation.dbConnector.MongoService;
import com.database.federation.dbConnector.MySQLService;
import com.database.federation.ontology.Ontology;
import com.database.federation.ontology.OntologyService;
import com.database.federation.user.UserModel;
import com.database.federation.user.UserRole;
import com.database.federation.utils.ClassWithProperties;

/**
 * UserDataController handles personal data access for Data Subjects.
 * 
 * ROLE-BASED ACCESS CONTROL:
 * - Only Data Subjects can access personal data endpoints
 * - Data Controllers cannot access user data (different business purpose)
 * - All endpoints require authentication and specific role authorization
 * 
 * BUSINESS LOGIC:
 * Data Subjects are individuals whose personal data is stored across various databases
 * They have the right to view, search, and manage their personal information
 */
@RestController
@RequestMapping("/userData")
public class UserDataController {

    private final DatabaseService databaseService;
    private final UserDataService userDataService;
    private final OntologyService ontologyService;

    @Autowired
    public UserDataController(DatabaseService databaseService, OntologyService ontologyService) throws Exception {
        this.databaseService = databaseService;
        this.userDataService = new UserDataService();
        this.ontologyService = ontologyService;
    }

    /**
     * Legacy user creation endpoint - DEPRECATED
     * 
     * FUTURE: This should be removed as user creation is handled by UserController
     * KEEPING: For backward compatibility during transition
     */
    @PostMapping("/users")
    public ResponseEntity<String> addDocument(@RequestBody UserModel user) {
        try {
            // DEPRECATED: User creation should use UserController.addDocument instead
            System.out.println("DEPRECATED: User creation via UserDataController");
            return new ResponseEntity<>("User creation should use /users endpoint", HttpStatus.BAD_REQUEST);
        } catch (Exception e) {
            return new ResponseEntity<>("Failed to add document: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get user by ID - SUBJECT ONLY
     * 
     * ROLE RESTRICTION: Only Data Subjects should access user profile information
     * BUSINESS LOGIC: Subjects need to view their profile and account details
     * FUTURE ENHANCEMENT: Users should only see their own profile
     */
    @RequireRole(value = UserRole.SUBJECT, message = "Only Data Subjects can access user profile information")
    @GetMapping("/users/{id}")
    public ResponseEntity<String> getUserById(@PathVariable String id, 
                                              @RequestAttribute("userAfm") String userAfm) {
        try {
            // PLACEHOLDER: Implement user profile retrieval
            // SECURITY: Should verify user can only access their own profile
            System.out.println("User profile accessed: " + id + " by " + userAfm);
            return new ResponseEntity<>("User profile data for ID: " + id, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Failed to get user " + id + " for " + userAfm + ": " + e.getMessage());
            return new ResponseEntity<>("Failed to retrieve user profile", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Get personal data across all databases - SUBJECT ONLY
     * 
     * ROLE RESTRICTION: Only Data Subjects can view personal data
     * BUSINESS LOGIC: Subjects have right to see their data across all connected databases
     * 
     * DATA PRIVACY WORKFLOW:
     * 1. Verify user is Data Subject (via @RequireRole)
     * 2. Get all databases in the system
     * 3. For each database, extract data matching user's AFM
     * 4. Apply ontology mapping to standardize data format
     * 5. Apply access control rules (privacy categories)
     * 6. Return aggregated personal data
     */
    @RequireRole(value = UserRole.SUBJECT, message = "Only Data Subjects can access personal data")
    @GetMapping
    public ResponseEntity<List<UserDataGlobalFormat>> getUserData(@RequestAttribute("userAfm") String userAfm) {
        try {
            // Track personal data access
            System.out.println("Personal data access by Subject (AFM: " + userAfm + ")");
            
            List<UserDataGlobalFormat> results = new ArrayList<>();
            
            // Check all connected databases for user's information
            List<DatabaseModel> dbs = databaseService.getAllDatabases();
            
            // Process each database to extract user's data
            for (DatabaseModel db : dbs) {
                try {
                    // check if database contains user's data
                    boolean hasUserData = false;
                    
                    if (db.getDbType().equals("sql")) {
                        // SQL DATABASE: Quick query to check if AFM exists
                        MySQLService dbService = new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                        hasUserData = dbService.hasUserData(userAfm);
                    } else if (db.getDbType().equals("nosql")) {
                        // NOSQL DATABASE: Quick query to check if AFM exists
                        MongoService dbService = new MongoService(db.getUrl(), db.getDbName());
                        hasUserData = dbService.hasUserData(userAfm);
                    }
                    
                    // proceed to next db if user has no data in this database
                    if (!hasUserData) {
                        System.out.println("Skipping database " + db.getId() + " - no data for user " + userAfm);
                        continue;
                    }
                    
                    // Load ontology for semantic data mapping (only for databases with user data)
                    Ontology ontology = new Ontology(OntologyService.getNewOntologyPrefix(db.getId()),
                            "./" + db.getId() + ".owl", false);
                    UserDataGlobalFormat result = ontology.getGlobalFormat();
                    result.setCompanyName(db.getCompanyName());
                    result.setDatabaseId(db.getId());
                    
                    // Extract data based on database type
                    if (db.getDbType().equals("sql")) {
                        // SQL DATABASE: Use JDBC to query user data by AFM
                        MySQLService dbService = new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                        dbService.mapDatabaseToGlobalFormat(result, userAfm);
                    } else if (db.getDbType().equals("nosql")) {
                        // NOSQL DATABASE: Use MongoDB driver to query user data by AFM
                        MongoService dbService = new MongoService(db.getUrl(), db.getDbName());
                        dbService.mapDatabaseToGlobalFormat(result, userAfm);
                    }
                    
                    // STEP 3e: Apply access control and privacy rules
                    // PRIVACY COMPLIANCE: Respect data category restrictions and user preferences
                    ontologyService.respectAccessControl(result, db.getId());
                    
                    results.add(result);
                    
                } catch (Exception dbError) {
                    // DATABASE ERROR: Log but continue with other databases
                    System.err.println("Failed to process database " + db.getId() + " for user " + userAfm + ": " + dbError.getMessage());
                }
            }

            // STEP 4: Log successful data retrieval
            System.out.println("Personal data retrieved from " + results.size() + " databases for user " + userAfm);
            
            return new ResponseEntity<>(results, HttpStatus.OK);
        } catch (Exception e) {
            // ERROR HANDLING: Log error and return generic message
            System.err.println("Failed to retrieve user data for " + userAfm + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Change access control for specific data - SUBJECT ONLY
     * 
     * ROLE RESTRICTION: Only Data Subjects can modify their data access controls
     * PRIVACY CONTROL: Subjects can set privacy categories for their data
     * 
     * WORKFLOW:
     * 1. Verify user is Data Subject
     * 2. Apply privacy category to specific data field
     * 3. Update ontology access control rules
     */
    @RequireRole(value = UserRole.SUBJECT, message = "Only Data Subjects can control access to their data")
    @PostMapping("/database/{dbId}/accessControl")
    public ResponseEntity<String> changeAccessControl(@RequestAttribute("userAfm") String userAfm,
            @RequestBody CategoryForData dataCategory, @PathVariable String dbId) {
        try {
            // PRIVACY CONTROL: Subject sets access level for their specific data
            // GDPR COMPLIANCE: Users have right to control their data access
            System.out.println("Access control change by Subject (AFM: " + userAfm + ") for database " + dbId);
            
            ontologyService.changeAccessControlOfData(dataCategory, dbId, userAfm);

            return new ResponseEntity<>("Data access control updated successfully", HttpStatus.CREATED);
        } catch (Exception e) {
            System.err.println("Failed to update access control for user " + userAfm + ": " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>("Failed to update access control", HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    /**
     * Filter personal data with search criteria - SUBJECT ONLY
     * 
     * ROLE RESTRICTION: Only Data Subjects can search their personal data
     * SEARCH FUNCTIONALITY: Advanced filtering across federated databases
     * 
     * WORKFLOW:
     * 1. Verify user is Data Subject
     * 2. Apply ontology-based filters to determine relevant databases
     * 3. Execute search across selected databases
     * 4. Apply access control to results
     * 5. Return filtered personal data
     */
    @RequireRole(value = UserRole.SUBJECT, message = "Only Data Subjects can search their personal data")
    @PostMapping("/filter")
    public ResponseEntity<List<UserDataGlobalFormat>> getFilteredUserData(@RequestAttribute("userAfm") String userAfm,
            @RequestBody UserDataFilter filter) {

        try {
            // AUDIT LOG: Track search operations
            System.out.println("Data search initiated by Subject (AFM: " + userAfm + ")");
            
            // STEP 1: Initialize results and database selection
            List<UserDataGlobalFormat> results = new ArrayList<>();
            List<DatabaseModel> databases = new ArrayList<>();

            // STEP 2: Determine which databases to search
            if (filter.getDatabaseId() != null) {
                // SPECIFIC DATABASE: User selected particular database to search
                DatabaseModel db = databaseService.findDatabaseById(filter.getDatabaseId());
                if (db != null) {
                    // ONTOLOGY FILTERING: Check if database schema matches search criteria
                    Ontology ontology = new Ontology(OntologyService.getNewOntologyPrefix(db.getId()),
                            "./" + db.getId() + ".owl", false);
                    if (ontologyService.checkFilters(filter, ontology)) {
                        databases.add(db);
                    }
                }
            } else {
                // ALL DATABASES: Search across all available databases
                List<DatabaseModel> dbs = databaseService.getAllDatabases();
                for (DatabaseModel db : dbs) {
                    // ONTOLOGY FILTERING: Only search databases with matching schema
                    Ontology ontology = new Ontology(OntologyService.getNewOntologyPrefix(db.getId()),
                            "./" + db.getId() + ".owl", false);
                    if (ontologyService.checkFilters(filter, ontology)) {
                        databases.add(db);
                    }
                }
            }

            // STEP 3: Execute search on selected databases
            for (DatabaseModel db : databases) {
                try {
                    // STEP 3a: FIRST check if database contains user's data
                    // PRIVACY COMPLIANCE: Only load database info if user has data there
                    boolean hasUserData = false;
                    
                    if (db.getDbType().equals("sql")) {
                        // SQL DATABASE: Quick query to check if AFM exists
                        MySQLService dbService = new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                        hasUserData = dbService.hasUserData(userAfm);
                    } else if (db.getDbType().equals("nosql")) {
                        // NOSQL DATABASE: Quick query to check if AFM exists
                        MongoService dbService = new MongoService(db.getUrl(), db.getDbName());
                        hasUserData = dbService.hasUserData(userAfm);
                    }
                    
                    // STEP 3b: ONLY proceed if user has data in this database
                    if (!hasUserData) {
                        // SKIP DATABASE: User has no data here, don't load schema or company info
                        System.out.println("Skipping database " + db.getId() + " in filter - no data for user " + userAfm);
                        continue;
                    }
                    
                    // STEP 3c: Set up ontology mapping (only for databases with user data)
                    Ontology ontology = new Ontology(OntologyService.getNewOntologyPrefix(db.getId()),
                            "./" + db.getId() + ".owl", false);
                    UserDataGlobalFormat result = ontology.getGlobalFormat();
                    result.setDatabaseId(db.getId());
                    result.setCompanyName(db.getCompanyName());
                    
                    // STEP 3d: Extract user data from database
                    if (db.getDbType().equals("sql")) {
                        MySQLService dbService = new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                        dbService.mapDatabaseToGlobalFormat(result, userAfm);
                    } else if (db.getDbType().equals("nosql")) {
                        MongoService dbService = new MongoService(db.getUrl(), db.getDbName());
                        dbService.mapDatabaseToGlobalFormat(result, userAfm);
                    }
                    
                    // STEP 3e: Apply access control
                    ontologyService.respectAccessControl(result, db.getId());
                    results.add(result);
                    
                } catch (Exception dbError) {
                    System.err.println("Search failed for database " + db.getId() + ": " + dbError.getMessage());
                }
            }

            // STEP 4: Apply user-specified filters to results
            List<UserDataGlobalFormat> toRemove = new ArrayList<>();
            for (UserDataGlobalFormat res : results) {
                res.applyFilters(filter);
                // REMOVE EMPTY RESULTS: Don't return databases with no matching data
                if (res.getCollections() == null || res.getCollections().isEmpty()) {
                    toRemove.add(res);
                }
            }

            // STEP 5: Clean up empty results
            for (UserDataGlobalFormat res : toRemove) {
                results.remove(res);
            }

            // AUDIT LOG: Track search completion
            System.out.println("Search completed for user " + userAfm + ": " + results.size() + " databases with results");

            return new ResponseEntity<>(results, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Search failed for user " + userAfm + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get databases containing user's personal data - SUBJECT ONLY
     * 
     * ROLE RESTRICTION: Only Data Subjects can view which databases contain their data
     * BUSINESS LOGIC: Subjects need to know which databases they can filter/search
     * 
     * WORKFLOW:
     * 1. Verify user is Data Subject
     * 2. Check all databases for user's personal data (by AFM)
     * 3. Extract entity names from database ontologies
     * 4. Return list of databases containing user data with entity information
     * 5. Used by frontend for database selection in filter modal
     */
    @RequireRole(value = UserRole.SUBJECT, message = "Only Data Subjects can view their data sources")
    @GetMapping("/databases")
    public ResponseEntity<List<DatabaseInfo>> getUserDatabases(@RequestAttribute("userAfm") String userAfm) {
        try {
            // AUDIT LOG: Track database discovery request
            System.out.println("Database discovery request by Subject (AFM: " + userAfm + ")");
            
            // STEP 1: Initialize results collection
            List<DatabaseInfo> userDatabases = new ArrayList<>();
            
            // STEP 2: Get all databases and check each for user's data
            List<DatabaseModel> allDatabases = databaseService.getAllDatabases();
            
            for (DatabaseModel db : allDatabases) {
                try {
                    // STEP 3: Quick check if database contains user's data
                    boolean hasUserData = false;
                    
                    if (db.getDbType().equals("sql")) {
                        // SQL DATABASE: Quick query to check if AFM exists
                        MySQLService dbService = new MySQLService(db.getUrl(), db.getDbName(), "root", "root_pass");
                        hasUserData = dbService.hasUserData(userAfm);
                    } else if (db.getDbType().equals("nosql")) {
                        // NOSQL DATABASE: Quick query to check if AFM exists
                        MongoService dbService = new MongoService(db.getUrl(), db.getDbName());
                        hasUserData = dbService.hasUserData(userAfm);
                    }
                    
                    // STEP 4: Add database to results if it contains user data
                    if (hasUserData) {
                        DatabaseInfo dbInfo = new DatabaseInfo();
                        dbInfo.setDatabaseId(db.getId());
                        dbInfo.setCompanyName(db.getCompanyName());
                        dbInfo.setDatabaseType(db.getDbType());
                        
                        // STEP 5: Extract entity names from database ontology
                        List<String> entityNames = new ArrayList<>();
                        try {
                            Ontology ontology = new Ontology(OntologyService.getNewOntologyPrefix(db.getId()),
                                    "./" + db.getId() + ".owl", false);
                            
                            // Get top-level classes (database entities)
                            List<String> topLevelClasses = ontology.getTopLevelClasses();
                            
                            // Extract their Schema.org superclass names (Person, Order, etc.)
                            for (String className : topLevelClasses) {
                                try {
                                    String superClass = ontology.getSuperClass(className);
                                    if (superClass != null && !superClass.isEmpty()) {
                                        entityNames.add(superClass);
                                    }
                                } catch (Exception entityError) {
                                    System.err.println("Failed to get superclass for " + className + " in database " + db.getId() + ": " + entityError.getMessage());
                                }
                            }
                            
                        } catch (Exception ontologyError) {
                            System.err.println("Failed to load ontology for database " + db.getId() + ": " + ontologyError.getMessage());
                            // If ontology loading fails, fall back to database type in parentheses
                            entityNames.add(db.getDbType());
                        }
                        
                        dbInfo.setEntityNames(entityNames);
                        userDatabases.add(dbInfo);
                    }
                    
                } catch (Exception dbError) {
                    // DATABASE ERROR: Log but continue checking other databases
                    System.err.println("Failed to check database " + db.getId() + " for user " + userAfm + ": " + dbError.getMessage());
                }
            }
            
            // STEP 6: Log successful discovery
            System.out.println("Found " + userDatabases.size() + " databases containing data for user " + userAfm);
            
            return new ResponseEntity<>(userDatabases, HttpStatus.OK);
        } catch (Exception e) {
            // ERROR HANDLING: Log error and return generic message
            System.err.println("Failed to discover databases for user " + userAfm + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
