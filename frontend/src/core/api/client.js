const BACKEND_URL = "http://localhost:8081";

/**
 * Base API Client - Handles common HTTP operations
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Centralized request handling
 * - Consistent error handling
 * - Automatic token management
 * - Response transformation
 */

/**
 * Transform response to JSON or text based on content type
 */
function transformToJsonOrTextPromise(response) {
  const contentLength = response.headers.get("Content-Length");
  const contentType = response.headers.get("Content-Type");
  
  if (
    contentLength !== "0" &&
    contentType &&
    contentType.includes("application/json")
  ) {
    return response.json();
  } else {
    return response.text();
  }
}

/**
 * Base request function with error handling
 */
export async function sendRequest(url, { method = "GET", body, headers = {}, skipAuthRedirect = false } = {}) {
  const options = {
    method,
    headers: new Headers({ 
      "content-type": "application/json", 
      ...headers 
    }),
    body: body ? JSON.stringify(body) : null,
  };

  return fetch(url, options).then((res) => {
    const jsonOrTextPromise = transformToJsonOrTextPromise(res);

    if (res.ok) {
      return jsonOrTextPromise;
    } else {
      return jsonOrTextPromise.then(function (response) {
        const responseObject = {
          status: res.status,
          ok: false,
          message: typeof response === "string" ? response : response?.message || "Unknown error",
        };

        // Auto-redirect on authentication failure (skip for explicit opt-out, e.g., login)
        if (res.status === 401 && !skipAuthRedirect) {
          localStorage.removeItem('token');
          window.location.href = '/';
        }

        return Promise.reject(responseObject);
      });
    }
  });
}

/**
 * Authenticated request - automatically adds Bearer token
 */
export async function authenticatedRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    throw new Error('No authentication token found');
  }

  const headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`
  };

  return sendRequest(`${BACKEND_URL}${endpoint}`, {
    ...options,
    headers
  });
}

/**
 * Public request - no authentication required
 */
export async function publicRequest(endpoint, options = {}) {
  return sendRequest(`${BACKEND_URL}${endpoint}`, options);
}

export { BACKEND_URL }; 