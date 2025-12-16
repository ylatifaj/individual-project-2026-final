/**
 * Shared Utility Functions
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Better organization by category
 * - Improved function naming
 * - Better error handling
 * - JSDoc documentation
 */

// ============================================================================
// COLOR UTILITIES
// ============================================================================

/**
 * Generate a new HSL color based on an existing color
 * @param {string} existingColor - HSL color string
 * @param {number} hueOffset - Hue adjustment (-360 to 360)
 * @param {number} saturationOffset - Saturation adjustment (-100 to 100)
 * @param {number} lightnessOffset - Lightness adjustment (-100 to 100)
 * @returns {string} New HSL color string
 */
export function generateLayerColor(existingColor, hueOffset = 0, saturationOffset = 0, lightnessOffset = -10) {
  try {
    const existingHSL = existingColor.match(/\d+/g)?.map(Number);
    
    if (!existingHSL || existingHSL.length < 3) {
      console.warn('Invalid color format provided:', existingColor);
      return 'hsl(0, 0%, 90%)'; // Default fallback
    }

    let [hue, saturation, lightness] = existingHSL;

    // Adjust HSL components with bounds checking
    hue = (hue + hueOffset) % 360;
    saturation = Math.min(100, Math.max(0, saturation + saturationOffset));
    lightness = Math.min(90, Math.max(10, lightness + lightnessOffset));

    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  } catch (error) {
    console.error('Error generating layer color:', error);
    return 'hsl(0, 0%, 90%)'; // Default fallback
  }
}

// ============================================================================
// DATA TYPE UTILITIES
// ============================================================================

/**
 * Check if a property represents a data type (not an object property)
 * @param {Object} property - Property object to check
 * @returns {boolean} True if it's a data type property
 */
export function isDataTypeProperty(property) {
  if (!property || typeof property !== 'object') {
    return false;
  }
  return !property.objectProperty;
}

/**
 * Check if a property is an object property
 * @param {Object} property - Property object to check
 * @returns {boolean} True if it's an object property
 */
export function isObjectProperty(property) {
  return !isDataTypeProperty(property);
}

// ============================================================================
// DATABASE UTILITIES
// ============================================================================

/**
 * Get reference class property name from database structure
 * @param {Object} database - Database object
 * @param {string} className - Name of the class
 * @param {string} property - Property name
 * @returns {string|null} Reference property name or null if not found
 */
export function getReferenceClassProperty(database, className, property) {
  try {
    if (!database?.collections || !className || !property) {
      return null;
    }

    const collection = database.collections.find(
      collection => collection.nameInDb === className
    );
    
    if (!collection?.documents?.[0]) {
      return null;
    }

    const field = collection.documents[0].find(
      field => field.dbField === property
    );
    
    return field ? `${collection.name}.${field.field}` : null;
  } catch (error) {
    console.error('Error getting reference class property:', error);
    return null;
  }
}

// ============================================================================
// ARRAY UTILITIES
// ============================================================================

/**
 * Sort an array of objects by a specific attribute
 * @param {Array} objects - Array of objects to sort
 * @param {string} attribute - Attribute name to sort by
 * @returns {Array} Sorted array (mutates original array)
 */
export function sortObjectsByAttribute(objects, attribute) {
  if (!Array.isArray(objects) || !attribute) {
    console.warn('Invalid parameters for sortObjectsByAttribute');
    return objects;
  }

  return objects.sort((a, b) => {
    const valueA = a?.[attribute];
    const valueB = b?.[attribute];

    // Handle null/undefined values
    if (valueA == null && valueB == null) return 0;
    if (valueA == null) return 1;
    if (valueB == null) return -1;

    // Sort by type
    if (typeof valueA === 'number' && typeof valueB === 'number') {
      return valueA - valueB;
    } else if (typeof valueA === 'string' && typeof valueB === 'string') {
      return valueA.localeCompare(valueB);
    } else if (valueA instanceof Date && valueB instanceof Date) {
      return valueA.getTime() - valueB.getTime();
    }
    
    // Fallback to string comparison
    return String(valueA).localeCompare(String(valueB));
  });
}

/**
 * Sort array without mutating original (returns new array)
 * @param {Array} objects - Array of objects to sort
 * @param {string} attribute - Attribute name to sort by
 * @returns {Array} New sorted array
 */
export function sortObjectsByAttributeImmutable(objects, attribute) {
  if (!Array.isArray(objects)) {
    return [];
  }
  return sortObjectsByAttribute([...objects], attribute);
}

// ============================================================================
// VALIDATION UTILITIES
// ============================================================================

/**
 * Check if a value is empty (null, undefined, empty string, empty array)
 * @param {any} value - Value to check
 * @returns {boolean} True if empty
 */
export function isEmpty(value) {
  if (value == null) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Safely get nested object property
 * @param {Object} obj - Object to traverse
 * @param {string} path - Dot notation path (e.g., 'user.profile.name')
 * @param {any} defaultValue - Default value if path not found
 * @returns {any} Value at path or default value
 */
export function getNestedProperty(obj, path, defaultValue = undefined) {
  try {
    return path.split('.').reduce((current, key) => {
      return current?.[key];
    }, obj) ?? defaultValue;
  } catch (error) {
    console.warn('Error accessing nested property:', error);
    return defaultValue;
  }
}

// ============================================================================
// STRING UTILITIES
// ============================================================================

/**
 * Capitalize first letter of a string
 * @param {string} str - String to capitalize
 * @returns {string} Capitalized string
 */
export function capitalize(str) {
  if (typeof str !== 'string' || str.length === 0) {
    return str;
  }
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Convert camelCase to Title Case
 * @param {string} str - camelCase string
 * @returns {string} Title Case string
 */
export function camelToTitle(str) {
  if (typeof str !== 'string') {
    return str;
  }
  return str
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, char => char.toUpperCase())
    .trim();
}

/**
 * JWT and Authentication Utilities
 */

/**
 * Parse JWT token to extract payload
 * @param {string} token - JWT token
 * @returns {Object|null} Parsed token payload or null if invalid
 */
export function parseJWT(token) {
  try {
    if (!token || typeof token !== 'string') {
      return null;
    }

    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch (error) {
    console.error('Error parsing JWT token:', error);
    return null;
  }
}

/**
 * Check if JWT token is expired
 * @param {string} token - JWT token
 * @returns {boolean} True if token is expired
 */
export function isTokenExpired(token) {
  try {
    const payload = parseJWT(token);
    if (!payload || !payload.exp) {
      return true;
    }

    const now = Math.floor(Date.now() / 1000);
    return payload.exp < now;
  } catch (error) {
    console.error('Error checking token expiration:', error);
    return true;
  }
}

/**
 * Get user info from JWT token
 * @param {string} token - JWT token
 * @returns {Object|null} User information or null
 */
export function getUserFromToken(token) {
  const payload = parseJWT(token);
  if (!payload) {
    return null;
  }

  return {
    id: payload.sub || payload.userId,
    name: payload.name,
    surname: payload.surname,
    role: payload.role,
    primaryRole: payload.primaryRole || payload.role,
    roles: payload.roles || (payload.role ? [payload.role] : []),
    exp: payload.exp,
    iat: payload.iat
  };
} 