package com.database.federation.configurations;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import com.database.federation.user.UserRole;

/**
 * @RequireRole annotation for method-level role-based authorization.
 * 
 * PURPOSE: Declarative way to specify which roles can access specific endpoints
 * USAGE: Place on controller methods to restrict access by role
 * WORKFLOW: AuthInterceptor checks this annotation and validates user roles
 * 
 * EXAMPLES:
 * @RequireRole(UserRole.CONTROLLER) - Only Data Controllers can access
 * @RequireRole(UserRole.SUBJECT) - Only Data Subjects can access
 * 
 * FUTURE EXPANSION: Could support multiple roles:
 * @RequireRole({UserRole.CONTROLLER, UserRole.ADMIN})
 */
@Target(ElementType.METHOD)  // Can only be applied to methods
@Retention(RetentionPolicy.RUNTIME)  // Available at runtime for reflection
public @interface RequireRole {
    
    /**
     * The role required to access this endpoint
     * 
     * AUTHORIZATION: AuthInterceptor will check if user's JWT contains this role
     * VALIDATION: Request denied if user doesn't have required role
     * 
     * @return The UserRole required for access
     */
    UserRole value();
    
    /**
     * Optional error message when access is denied
     * 
     * CUSTOMIZATION: Allows specific error messages per endpoint
     * DEFAULT: Generic "Access denied" message if not specified
     * 
     * @return Custom error message for this endpoint
     */
    String message() default "Access denied: insufficient privileges";
} 