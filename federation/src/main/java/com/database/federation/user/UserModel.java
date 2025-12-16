package com.database.federation.user;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.util.ArrayList;
import java.time.LocalDateTime;

/**
 * UserModel represents a user in our role-based access control system.
 * 
 * DATABASE STORAGE: This model is stored in MongoDB "users" collection
 * ROLE WORKFLOW: roles[] contains all roles user has, primaryRole determines default view
 * FUTURE-PROOF: Designed to handle multiple roles per user, but initially implemented as single role
 */
@Document(collection = "users")
public class UserModel {

  // EXISTING FIELDS - maintaining backward compatibility
  @Id
  private String id; // MongoDB generated unique identifier
  private String afm; // Greek tax identification number - used as business key
  private String name; // User's first name
  private String surname; // User's last name  
  private String username; // Username for authentication - unique identifier for login
  private String password; // Hashed password (never store plain text!)

  // NEW ROLE-BASED FIELDS
  /**
   * roles: List of UserRole enums that this user possesses
   * STORAGE: MongoDB stores this as array: ["CONTROLLER"] or ["SUBJECT"] or ["CONTROLLER", "SUBJECT"]
   * ACCESS CONTROL: Used by AuthInterceptor to check if user has required role for endpoints
   * CURRENT IMPLEMENTATION: Array contains single role, but ready for multiple roles later
   */
  private List<UserRole> roles;
  
  /**
   * primaryRole: The default/main role when user logs in
   * PURPOSE: When user has multiple roles, this determines which dashboard they see first
   * WORKFLOW: Login → JWT contains primaryRole → Frontend routes to appropriate dashboard
   */
  private UserRole primaryRole;
  
  /**
   * isActive: Controls whether user account is enabled
   * SECURITY: Allows disabling accounts without deletion (audit trail preservation)
   * DEFAULT: true for new users
   */
  private boolean isActive;
  
  /**
   * createdAt: When user account was created
   * AUDIT: Helps with user management and compliance requirements
   */
  private LocalDateTime createdAt;

  // DEFAULT CONSTRUCTOR
  /**
   * Default constructor - MongoDB requires this for document mapping
   * INITIALIZATION: Sets default values for new fields to prevent null pointer exceptions
   */
  public UserModel() {
    this.roles = new ArrayList<>(); // Initialize empty list to prevent NullPointerException
    this.isActive = true; // New users are active by default
    this.createdAt = LocalDateTime.now(); // Set creation timestamp
  }

  // EXISTING GETTERS AND SETTERS - unchanged for backward compatibility
  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getAfm() {
    return afm;
  }

  public void setAfm(String afm) {
    this.afm = afm;
  }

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

  public void setPassword(String password) {
    this.password = password;
  }

  public String getPassword() {
    return password;
  }

  // NEW ROLE-BASED GETTERS AND SETTERS
  
  /**
   * getRoles: Returns list of all roles user possesses
   * USAGE: AuthInterceptor calls this to check permissions
   * EXAMPLE: if (user.getRoles().contains(UserRole.CONTROLLER)) { allow access }
   */
  public List<UserRole> getRoles() {
    return roles;
  }

  /**
   * setRoles: Sets the complete list of roles for user
   * USAGE: During user creation/modification
   * VALIDATION: Should ensure at least one role is always present
   */
  public void setRoles(List<UserRole> roles) {
    this.roles = roles;
  }

  /**
   * getPrimaryRole: Returns the main/default role for this user
   * USAGE: Determines which dashboard to show after login
   * FRONTEND ROUTING: Used to redirect user to appropriate interface
   */
  public UserRole getPrimaryRole() {
    return primaryRole;
  }

  /**
   * setPrimaryRole: Sets the primary role for this user
   * VALIDATION: Should be one of the roles in the roles list
   */
  public void setPrimaryRole(UserRole primaryRole) {
    this.primaryRole = primaryRole;
  }

  /**
   * isActive: Returns whether user account is enabled
   * SECURITY: Disabled accounts cannot log in
   */
  public boolean isActive() {
    return isActive;
  }

  /**
   * setActive: Enable/disable user account
   * SECURITY: Alternative to deleting users (preserves audit trail)
   */
  public void setActive(boolean active) {
    isActive = active;
  }

  /**
   * getCreatedAt: Returns account creation timestamp
   * AUDIT: Used for reporting and compliance
   */
  public LocalDateTime getCreatedAt() {
    return createdAt;
  }

  /**
   * setCreatedAt: Sets account creation timestamp
   * USAGE: Typically only set during account creation
   */
  public void setCreatedAt(LocalDateTime createdAt) {
    this.createdAt = createdAt;
  }

  // CONVENIENCE METHODS FOR ROLE CHECKING
  
  /**
   * hasRole: Check if user has a specific role
   * CONVENIENCE METHOD: Cleaner than checking roles.contains() everywhere
   * USAGE: if (user.hasRole(UserRole.CONTROLLER)) { ... }
   */
  public boolean hasRole(UserRole role) {
    return roles != null && roles.contains(role);
  }

  /**
   * addRole: Add a role to user's role list
   * CONVENIENCE METHOD: For adding roles after user creation
   * PREVENTS DUPLICATES: Only adds if role not already present
   */
  public void addRole(UserRole role) {
    if (roles == null) {
      roles = new ArrayList<>(); // Ensure list exists
    }
    if (!roles.contains(role)) {
      roles.add(role); // Only add if not already present
    }
  }

  /**
   * removeRole: Remove a role from user's role list
   * CONVENIENCE METHOD: For removing roles
   * SAFETY: Ensures at least one role remains
   */
  public void removeRole(UserRole role) {
    if (roles != null && roles.size() > 1) { // Keep at least one role
      roles.remove(role);
    }
  }
}
