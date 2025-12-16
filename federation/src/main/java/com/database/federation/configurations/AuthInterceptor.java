package com.database.federation.configurations;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

import com.database.federation.utils.JwtObject;
import com.database.federation.utils.JwtUtils;
import com.database.federation.user.UserRole;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * AuthInterceptor handles authentication and role-based authorization for all requests.
 * 
 * SECURITY WORKFLOW:
 * 1. Request comes in → Check if endpoint requires protection
 * 2. Extract JWT token from Authorization header
 * 3. Validate token signature and expiration
 * 4. Extract user role information from token
 * 5. Check if user has required role for endpoint
 * 6. Allow/deny access based on authorization rules
 * 
 * ANNOTATIONS SUPPORTED:
 * - @Protected: Requires authentication (any valid user)
 * - @RequireRole: Requires specific role (CONTROLLER or SUBJECT)
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    /**
     * preHandle method - called before controller method execution
     * 
     * RESPONSIBILITY: 
     * - Authenticate user via JWT token
     * - Authorize user based on required roles
     * - Set user context for controller methods
     * 
     * RETURN VALUE:
     * - true: Allow request to proceed to controller
     * - false: Block request and return error response
     */
    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // STEP 1: Check if this is a controller method (not static resources)
        if (handler instanceof HandlerMethod) {
            HandlerMethod handlerMethod = (HandlerMethod) handler;
            
            // STEP 2: Check for role-based authorization first (more specific)
            RequireRole requireRoleAnnotation = handlerMethod.getMethodAnnotation(RequireRole.class);
            if (requireRoleAnnotation != null) {
                // ROLE-BASED ACCESS CONTROL: Specific role required
                return handleRoleBasedAuthorization(request, response, requireRoleAnnotation);
            }
            
            // STEP 3: Check for general authentication requirement
            Protected protectedAnnotation = handlerMethod.getMethodAnnotation(Protected.class);
            if (protectedAnnotation != null) {
                // BASIC AUTHENTICATION: Any valid user can access
                return handleBasicAuthentication(request, response);
            }
        }
        
        // STEP 4: No authentication required - public endpoint
        return true;
    }

    /**
     * Handle role-based authorization for @RequireRole annotated endpoints
     * 
     * PROCESS:
     * 1. Validate JWT token
     * 2. Extract user roles from token
     * 3. Check if user has required role
     * 4. Allow/deny access accordingly
     */
    private boolean handleRoleBasedAuthorization(HttpServletRequest request, HttpServletResponse response, RequireRole requireRole) {
        try {
            // STEP 1: Extract and validate JWT token
            JwtObject tokenData = extractAndValidateToken(request);
            if (tokenData == null) {
                // AUTHENTICATION FAILED: Invalid or missing token
                sendUnauthorizedResponse(response, "Authentication required");
                return false;
            }
            
            // STEP 2: Check if user has required role
            UserRole requiredRole = requireRole.value();
            if (!tokenData.hasRole(requiredRole)) {
                // AUTHORIZATION FAILED: User doesn't have required role
                String errorMessage = requireRole.message();
                sendForbiddenResponse(response, errorMessage + " (Required: " + requiredRole + ")");
                return false;
            }
            
            // STEP 3: Set user context for controller methods
            setUserContext(request, tokenData);
            
            // SUCCESS: User authenticated and authorized
            return true;
            
        } catch (Exception e) {
            // ERROR: Token parsing or validation failed
            System.err.println("Role authorization error: " + e.getMessage());
            sendUnauthorizedResponse(response, "Invalid authentication token");
            return false;
        }
    }

    /**
     * Handle basic authentication for @Protected annotated endpoints
     * 
     * PROCESS:
     * 1. Validate JWT token
     * 2. Set user context
     * 3. Allow access (no specific role required)
     */
    private boolean handleBasicAuthentication(HttpServletRequest request, HttpServletResponse response) {
        try {
            // STEP 1: Extract and validate JWT token
            JwtObject tokenData = extractAndValidateToken(request);
            if (tokenData == null) {
                // AUTHENTICATION FAILED: Invalid or missing token
                sendUnauthorizedResponse(response, "Authentication required");
                return false;
            }
            
            // STEP 2: Set user context for controller methods
            setUserContext(request, tokenData);
            
            // SUCCESS: User authenticated (no role check needed)
            return true;
            
        } catch (Exception e) {
            // ERROR: Token parsing or validation failed
            System.err.println("Basic authentication error: " + e.getMessage());
            sendUnauthorizedResponse(response, "Invalid authentication token");
            return false;
        }
    }

    /**
     * Extract JWT token from request and validate it
     * 
     * SECURITY STEPS:
     * 1. Extract Authorization header
     * 2. Verify Bearer token format
     * 3. Parse and validate JWT signature
     * 4. Check token expiration
     * 5. Return user data from token
     */
    private JwtObject extractAndValidateToken(HttpServletRequest request) {
        // STEP 1: Get Authorization header
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            // MISSING TOKEN: No Authorization header or wrong format
            return null;
        }
        
        // STEP 2: Extract token from "Bearer <token>" format
        String token = authHeader.substring(7); // Remove "Bearer " prefix
        
        try {
            // STEP 3: Parse and validate JWT token
            // JWT VALIDATION: This checks signature, expiration, and format
            JwtUtils jwtUtils = new JwtUtils();
            JwtObject tokenData = jwtUtils.parseToken(token, JwtObject.class);
            
            // STEP 4: Additional validation if needed
            if (tokenData.getAfm() == null || tokenData.getAfm().trim().isEmpty()) {
                // INVALID TOKEN: Missing required AFM field
                return null;
            }
            
            return tokenData;
            
        } catch (Exception e) {
            // TOKEN VALIDATION FAILED: Invalid signature, expired, or malformed
            System.err.println("Token validation failed: " + e.getMessage());
            return null;
        }
    }

    /**
     * Set user context in request attributes for controller access
     * 
     * CONTEXT SETTING: Controllers can access user info via @RequestAttribute
     * AVAILABLE ATTRIBUTES:
     * - userAfm: User's tax identification number (primary identifier)
     * - userRoles: List of user roles
     * - primaryRole: User's primary role
     */
    private void setUserContext(HttpServletRequest request, JwtObject tokenData) {
        // BACKWARD COMPATIBILITY: Existing controllers expect userAfm attribute
        request.setAttribute("userAfm", tokenData.getAfm());
        
        // NEW ROLE-BASED ATTRIBUTES: Available for new controllers
        request.setAttribute("userRoles", tokenData.getRoles());
        request.setAttribute("primaryRole", tokenData.getPrimaryRole());
        
        // COMPLETE USER CONTEXT: Full token data available if needed
        request.setAttribute("jwtData", tokenData);
    }

    /**
     * Send 401 Unauthorized response for authentication failures
     * 
     * HTTP STATUS: 401 indicates authentication is required
     * USAGE: Missing, invalid, or expired tokens
     */
    private void sendUnauthorizedResponse(HttpServletResponse response, String message) {
        try {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 401
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"" + message + "\"}");
        } catch (Exception e) {
            System.err.println("Error sending unauthorized response: " + e.getMessage());
        }
    }

    /**
     * Send 403 Forbidden response for authorization failures
     * 
     * HTTP STATUS: 403 indicates user is authenticated but lacks permission
     * USAGE: Valid user trying to access endpoint they don't have role for
     */
    private void sendForbiddenResponse(HttpServletResponse response, String message) {
        try {
            response.setStatus(HttpServletResponse.SC_FORBIDDEN); // 403
            response.setContentType("application/json");
            response.getWriter().write("{\"error\": \"" + message + "\"}");
        } catch (Exception e) {
            System.err.println("Error sending forbidden response: " + e.getMessage());
        }
    }
}
