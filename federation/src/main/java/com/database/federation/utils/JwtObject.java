package com.database.federation.utils;

import com.database.federation.user.UserRole;
import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.List;

/**
 * JwtObject represents the data stored inside JWT tokens for authentication and authorization.
 * 
 * SECURITY WORKFLOW: 
 * 1. User logs in → Server creates JwtObject with user info
 * 2. Server signs JwtObject into JWT token → Sent to client
 * 3. Client sends JWT with each request → Server validates and extracts JwtObject
 * 4. Server uses role information for authorization decisions
 * 
 * ROLE-BASED ACCESS: This object carries role information in every authenticated request
 * 
 * JSON SERIALIZATION: Uses Jackson annotations to control what gets included in JWT
 */
public class JwtObject {
  
  /**
   * afm: Greek tax identification number - unique user identifier
   * BUSINESS KEY: Primary identifier used throughout the system
   * USAGE: Used to filter user data and identify users across all operations
   * UNIQUENESS: AFM is unique per person, sufficient as sole identifier
   */
  private String afm;
  
  /**
   * roles: List of roles this user possesses
   * AUTHORIZATION: AuthInterceptor checks these roles against required permissions
   * STORAGE: JSON array in JWT: ["CONTROLLER"] or ["SUBJECT"] or ["CONTROLLER", "SUBJECT"]
   * CURRENT: Single role per user, but designed for multiple roles in future
   */
  private List<UserRole> roles;
  
  /**
   * primaryRole: Main role for UI navigation decisions
   * FRONTEND ROUTING: Determines which dashboard to show after login
   * EXAMPLE: If user has both roles, primaryRole decides default view
   */
  private UserRole primaryRole;

  /**
   * Default constructor - required for JSON deserialization
   * JWT PARSING: Jackson uses this when converting JWT payload back to JwtObject
   */
  public JwtObject() {
  }
  
  /**
   * Backward compatibility constructor - only AFM (legacy)
   * MIGRATION: Existing code that creates JwtObject(afm) still works
   * AUTO-ASSIGNMENT: Could assign default role here if needed
   */
  public JwtObject(String afm) {
    this.afm = afm;
  }
  
  /**
   * Full constructor for role-based authentication
   * NEW CODE: Use this constructor for complete user context in JWT
   * 
   * @param afm User's tax identification number (sufficient unique identifier)
   * @param roles List of roles user possesses
   * @param primaryRole Main role for default behavior
   */
  public JwtObject(String afm, List<UserRole> roles, UserRole primaryRole) {
    this.afm = afm;
    this.roles = roles;
    this.primaryRole = primaryRole;
  }

  // GETTERS AND SETTERS WITH DETAILED COMMENTS
  
  /**
   * getAfm: Returns user's tax identification number
   * USAGE: Filter user data, identify user across requests
   * CRITICAL: This is the key field for data access control and user identification
   */
  public String getAfm() {
    return afm;
  }

  /**
   * setAfm: Sets user's tax identification number
   * SECURITY: Should only be set during token creation, never modified after
   */
  public void setAfm(String afm) {
    this.afm = afm;
  }
  
  /**
   * getRoles: Returns all roles this user possesses
   * AUTHORIZATION: AuthInterceptor calls this to check permissions
   * EXAMPLE: if (jwtObject.getRoles().contains(UserRole.CONTROLLER)) { allow access }
   */
  public List<UserRole> getRoles() {
    return roles;
  }
  
  /**
   * setRoles: Sets the complete role list for user
   * TOKEN CREATION: Called when generating JWT during login
   */
  public void setRoles(List<UserRole> roles) {
    this.roles = roles;
  }
  
  /**
   * getPrimaryRole: Returns main role for UI decisions
   * FRONTEND: Used to determine default dashboard and navigation
   * WORKFLOW: Login → Check primaryRole → Redirect to appropriate page
   */
  public UserRole getPrimaryRole() {
    return primaryRole;
  }
  
  /**
   * setPrimaryRole: Sets the primary role
   * UI CONTROL: Determines default user experience
   */
  public void setPrimaryRole(UserRole primaryRole) {
    this.primaryRole = primaryRole;
  }
  
  // CONVENIENCE METHODS FOR ROLE CHECKING
  
  /**
   * hasRole: Check if user has a specific role
   * CONVENIENCE: Cleaner than checking roles.contains() in controllers
   * USAGE: if (jwtObject.hasRole(UserRole.CONTROLLER)) { ... }
   * NULL SAFETY: Returns false if roles list is null
   * SERIALIZATION: @JsonIgnore prevents this from appearing in JWT
   */
  @JsonIgnore
  public boolean hasRole(UserRole role) {
    return roles != null && roles.contains(role);
  }
  
  /**
   * isController: Check if user is a Data Controller
   * CONVENIENCE: Common check gets its own method
   * BUSINESS LOGIC: Controllers can manage databases and ontologies
   * SERIALIZATION: @JsonIgnore prevents this from appearing in JWT
   */
  @JsonIgnore
  public boolean isController() {
    return hasRole(UserRole.CONTROLLER);
  }
  
  /**
   * isSubject: Check if user is a Data Subject
   * CONVENIENCE: Common check gets its own method
   * BUSINESS LOGIC: Subjects can view their personal data
   * SERIALIZATION: @JsonIgnore prevents this from appearing in JWT
   */
  @JsonIgnore
  public boolean isSubject() {
    return hasRole(UserRole.SUBJECT);
  }
}
