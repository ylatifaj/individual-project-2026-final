package com.database.federation.user;

/**
 * UserRole enum defines the types of users in our role-based access control system.
 * This enum is the foundation of our authorization system - every user must have at least one role.
 * 
 * WORKFLOW: User selects role during signup → Role stored in database → Role checked for every request
 */
public enum UserRole {
    
    /**
     * CONTROLLER role represents organizations/companies that:
     * - Own and manage databases
     * - Add database connections to the system
     * - Configure ontology mappings for their data
     * - Control access to their data
     * 
     * PERMISSIONS: Can access /database endpoints, can manage databases
     */
    CONTROLLER,
    
    /**
     * SUBJECT role represents individuals whose data is stored in databases:
     * - View their personal data across different databases
     * - Search and filter their information
     * - See how their data is mapped to ontologies
     * 
     * PERMISSIONS: Can access /userdata endpoints, can view personal data only
     */
    SUBJECT
} 