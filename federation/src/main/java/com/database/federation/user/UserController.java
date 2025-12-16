package com.database.federation.user;

import java.util.List;
import java.util.Arrays;
import java.util.ArrayList;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.security.SecurityProperties.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.database.federation.configurations.Protected;
import com.database.federation.utils.JwtObject;
import com.database.federation.utils.JwtUtils;
import com.fasterxml.jackson.core.JsonProcessingException;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

/**
 * UserController handles all user-related operations including authentication and registration.
 * 
 * ROLE-BASED AUTHENTICATION WORKFLOW:
 * 1. User registers → chooses role → UserModel created with role info
 * 2. User logs in → credentials validated → JWT created with role info
 * 3. Client sends JWT with requests → AuthInterceptor validates role permissions
 * 4. Controllers use role info to determine allowed operations
 */
@RestController
public class UserController {

  private final UserService userService;
  private final PasswordService passwordService;
  @Autowired
  private JwtUtils jwtUtils;

  @Autowired
  public UserController(UserService userService, PasswordService passwordService) {
    this.userService = userService;
    this.passwordService = passwordService;
  }

  /**
   * Login endpoint - generates JWT token with role information
   * 
   * AUTHENTICATION WORKFLOW:
   * 1. Receive login credentials (username, password)
   * 2. Find user in database by username
   * 3. Verify password using BCrypt
   * 4. Create JwtObject with user's AFM, roles, and primaryRole
   * 5. Generate signed JWT token
   * 6. Return token to client for subsequent requests
   * 
   * ROLE INTEGRATION: JWT contains all role information needed for authorization
   */
  @PostMapping("/generateToken")
  public String generateToken(@RequestBody UserModel user) {
    try {
      // DEBUG: Log incoming credentials (never log passwords in production!)
      System.out.println("LOGIN ATTEMPT: username='" + user.getUsername() + "'");
      
      // STEP 1: Find user in database by username
      // DATABASE QUERY: MongoDB query to find exact username match
      UserModel userFromDb = userService.findUserByUsername(user.getUsername());
      
      // DEBUG: Check if user was found
      if (userFromDb == null) {
        System.err.println("USER NOT FOUND: No user with username='" + user.getUsername() + "'");
        throw new RuntimeException("Invalid credentials");
      }
      
      System.out.println("USER FOUND: AFM=" + userFromDb.getAfm() + ", Active=" + userFromDb.isActive() + 
                        ", Roles=" + userFromDb.getRoles());
      
      // STEP 2: Verify password using BCrypt hashing
      // SECURITY: Never compare plain text passwords, always use hash comparison
      System.out.println("PASSWORD CHECK: Comparing provided password with stored hash");
      if(passwordService.matchesPassword(user.getPassword(), userFromDb.getPassword())){
        
        System.out.println("PASSWORD MATCH: Authentication successful");
        
        // STEP 3: Check if user account is active
        // SECURITY: Disabled accounts cannot generate tokens even with correct credentials
        if (!userFromDb.isActive()) {
          System.err.println("ACCOUNT DISABLED: User account is not active");
          throw new RuntimeException("Account is disabled");
        }
        
        // STEP 4: Create JWT payload with complete user context
        // ROLE INFORMATION: Include all roles and primary role for frontend routing
        JwtObject tokenPayload = new JwtObject(
          userFromDb.getAfm(),              // AFM for data filtering and user identification
          userFromDb.getRoles(),            // List of roles for authorization
          userFromDb.getPrimaryRole()       // Primary role for UI routing
        );
        
        // STEP 5: Generate signed JWT token
        // EXPIRATION: 10 hours (36000000 milliseconds)
        // SECURITY: Token is cryptographically signed and cannot be tampered with
        long expirationTimeMillis = 36000000; // 10 hours
        String token = jwtUtils.generateToken(tokenPayload, expirationTimeMillis);
        
        System.out.println("TOKEN GENERATED: Successfully created JWT for user " + userFromDb.getAfm());
        return token;
      } else {
        System.err.println("PASSWORD MISMATCH: Provided password does not match stored hash");
      }
      
      // SECURITY: Generic error message to prevent username enumeration attacks
      throw new RuntimeException("Invalid credentials");
    } catch (Exception e) {
      // DEBUG: Log the actual error for debugging
      System.err.println("LOGIN ERROR: " + e.getMessage());
      e.printStackTrace();
      
      // SECURITY: Don't expose internal error details to prevent information leakage
      throw new RuntimeException("Invalid credentials");
    }
  }

  /**
   * Token parsing endpoint - for debugging and token validation
   * 
   * USAGE: Client can verify their token contains correct information
   * DEBUGGING: Helpful for frontend development to see token contents
   */
  @GetMapping("/parseToken")
  public JwtObject parseToken(@RequestParam String token) throws JsonProcessingException {
    // VALIDATION: Parse and return token contents
    // JWT SECURITY: This validates signature and expiration automatically
    return jwtUtils.parseToken(token, JwtObject.class);
  }

  /**
   * User registration endpoint - creates new user with role selection
   * 
   * REGISTRATION WORKFLOW:
   * 1. Receive user data including role selection from frontend
   * 2. Hash password using BCrypt
   * 3. Set up role information (single role stored as array for future expansion)
   * 4. Save user to MongoDB
   * 5. Return success confirmation
   * 
   * ROLE SETUP: Even single role is stored as array for future multiple role support
   */
  @PostMapping("/users")
  public ResponseEntity<String> addDocument(@RequestBody UserRegistrationRequest request) {
    try {
      // STEP 1: Validate password strength
      String passwordError = passwordService.getPasswordValidationError(request.getPassword());
      if (passwordError != null) {
        return new ResponseEntity<>("Password validation failed: " + passwordError, HttpStatus.BAD_REQUEST);
      }
      
      // STEP 2: Check if username already exists
      UserModel existingUser = userService.findUserByUsername(request.getUsername());
      if (existingUser != null) {
        return new ResponseEntity<>("Username already exists. Please choose a different username.", HttpStatus.CONFLICT);
      }
      
      // STEP 3: Create new user model from registration request
      UserModel user = new UserModel();
      user.setName(request.getName());
      user.setSurname(request.getSurname());
      user.setUsername(request.getUsername());
      user.setAfm(request.getAfm());
      
      // STEP 4: Hash password for secure storage
      // SECURITY: Never store plain text passwords in database
      user.setPassword(passwordService.hashPassword(request.getPassword()));
      
      // STEP 5: Set up role information for new user
      // CURRENT IMPLEMENTATION: Single role selection stored as array
      // FUTURE READY: Array structure ready for multiple role selection
      List<UserRole> userRoles = new ArrayList<>();
      userRoles.add(request.getRole()); // Add selected role to array
      user.setRoles(userRoles);
      user.setPrimaryRole(request.getRole()); // Primary role same as selected role for now
      
      // STEP 6: Set default values for new fields
      user.setActive(true); // New users are active by default
      // createdAt is set automatically in UserModel constructor
      
      // STEP 7: Save user to MongoDB
      // DATABASE: MongoDB will generate unique ID and store with role information
      UserModel addedUser = userService.addUser(user);
      
      // STEP 8: Return success response with user ID
      return new ResponseEntity<>(
        "User registered successfully with id: " + addedUser.getId() + 
        ", username: " + addedUser.getUsername() +
        " and role: " + addedUser.getPrimaryRole(), 
        HttpStatus.CREATED
      );
    } catch (Exception e) {
      // ERROR HANDLING: Log error for debugging but return generic message to client
      System.err.println("Registration error: " + e.getMessage());
      return new ResponseEntity<>("Failed to register user: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get user by ID - protected endpoint requiring authentication
   * 
   * PROTECTION: @Protected annotation ensures only authenticated users can access
   * USAGE: Admin functions or user profile management
   */
  @Protected
  @GetMapping("/users/{id}")
  public ResponseEntity<UserModel> getUserById(@PathVariable String id) {
    try {
      // DATABASE QUERY: Find user by MongoDB document ID
      UserModel user = userService.findUserById(id);
      if (user != null) {
        return new ResponseEntity<>(user, HttpStatus.OK);
      } else {
        return new ResponseEntity<>(null, HttpStatus.NOT_FOUND);
      }
    } catch (Exception e) {
      return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get all users - administrative endpoint
   * 
   * USAGE: User management, system administration
   * SECURITY: Should add role-based protection (only ADMIN role in future)
   */
  @GetMapping("/users")
  public ResponseEntity<List<UserModel>> getAllUsers() {
    try {
      // DATABASE QUERY: Fetch all users from MongoDB
      List<UserModel> users = userService.getAllUsers();
      return new ResponseEntity<>(users, HttpStatus.OK);
    } catch (Exception e) {
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Delete user by ID - administrative endpoint
   * 
   * SECURITY: Should be role-protected and possibly use soft delete instead
   * AUDIT: Consider keeping deleted users for compliance
   */
  @DeleteMapping("/users/{id}")
  public ResponseEntity<String> deleteUserById(@PathVariable String id) {
    try {
      // DATABASE OPERATION: Hard delete from MongoDB
      // TODO: Consider soft delete (set isActive = false) for audit trail
      userService.deleteUserById(id);
      return new ResponseEntity<>("User deleted successfully", HttpStatus.OK);
    } catch (Exception e) {
      return new ResponseEntity<>("Failed to delete user: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get user data endpoint - placeholder for user-specific data retrieval
   * 
   * FUTURE IMPLEMENTATION: User profile data, preferences, etc.
   */
  @GetMapping("/users/{id}/data")
  public ResponseEntity<String> getMethodName(@PathVariable String id) {
    // PLACEHOLDER: Implement user-specific data retrieval
    return new ResponseEntity<>("User data endpoint - to be implemented", HttpStatus.OK);
  }

  /**
   * Inner class for user registration requests
   * 
   * PURPOSE: Separate registration data from full UserModel
   * FRONTEND: This matches the registration form structure
   * VALIDATION: Could add validation annotations here
   */
  public static class UserRegistrationRequest {
    private String name;        // First name
    private String surname;     // Last name  
    private String username;    // Username for authentication - must be unique
    private String afm;         // Tax identification number
    private String password;    // Plain text password (will be hashed)
    private UserRole role;      // Selected role (CONTROLLER or SUBJECT)
    
    // GETTERS AND SETTERS for JSON deserialization
    
    public String getName() {
      return name;
    }
    
    public void setName(String name) {
      this.name = name;
    }
    
    public String getSurname() {
      return surname;
    }
    
    public void setSurname(String surname) {
      this.surname = surname;
    }
    
    public String getUsername() {
      return username;
    }
    
    public void setUsername(String username) {
      this.username = username;
    }
    
    public String getAfm() {
      return afm;
    }
    
    public void setAfm(String afm) {
      this.afm = afm;
    }
    
    public String getPassword() {
      return password;
    }
    
    public void setPassword(String password) {
      this.password = password;
    }
    
    public UserRole getRole() {
      return role;
    }
    
    public void setRole(UserRole role) {
      this.role = role;
    }
  }
}
