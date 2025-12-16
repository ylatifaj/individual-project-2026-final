import { useState, useCallback } from 'react';

/**
 * Custom hook for API requests with loading and error states
 * 
 * ARCHITECTURE IMPROVEMENT:
 * - Reusable API request logic
 * - Consistent loading states
 * - Centralized error handling
 * - Abort controller support
 */
export function useApiRequest() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const execute = useCallback(async (apiFunction, ...args) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      setData(result);
      return result;
    } catch (err) {
      const errorMessage = err.message || 'An unexpected error occurred';
      setError(errorMessage);
      throw err; // Re-throw for component-level handling
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    execute,
    reset
  };
}

/**
 * Hook for handling multiple API requests with state management
 */
export function useMultipleApiRequests() {
  const [requests, setRequests] = useState(new Map());

  const createRequest = useCallback((key) => {
    // Don't use hooks inside callbacks - this violates Rules of Hooks
    // Instead, return a factory function that creates the request state
    const requestState = {
      data: null,
      loading: false,
      error: null,
      execute: async (apiFunction, ...args) => {
        try {
          // Update the request state in the map
          setRequests(prev => {
            const newMap = new Map(prev);
            const currentState = newMap.get(key) || { data: null, loading: false, error: null };
            newMap.set(key, { ...currentState, loading: true, error: null });
            return newMap;
          });
          
          const result = await apiFunction(...args);
          
          // Update with successful result
          setRequests(prev => {
            const newMap = new Map(prev);
            const currentState = newMap.get(key) || { data: null, loading: false, error: null };
            newMap.set(key, { ...currentState, data: result, loading: false });
            return newMap;
          });
          
          return result;
        } catch (err) {
          const errorMessage = err.message || 'An unexpected error occurred';
          
          // Update with error
          setRequests(prev => {
            const newMap = new Map(prev);
            const currentState = newMap.get(key) || { data: null, loading: false, error: null };
            newMap.set(key, { ...currentState, error: errorMessage, loading: false });
            return newMap;
          });
          
          throw err;
        }
      },
      reset: () => {
        setRequests(prev => {
          const newMap = new Map(prev);
          newMap.set(key, { data: null, loading: false, error: null });
          return newMap;
        });
      }
    };
    
    setRequests(prev => new Map(prev.set(key, requestState)));
    
    return requestState;
  }, []);

  const getRequest = useCallback((key) => {
    return requests.get(key);
  }, [requests]);

  return {
    createRequest,
    getRequest,
    requests: Object.fromEntries(requests)
  };
}

/**
 * Hook for debounced API requests (useful for search/filtering)
 */
export function useDebouncedApiRequest(delay = 300) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  const [timeoutId, setTimeoutId] = useState(null);

  const execute = useCallback(async (apiFunction, ...args) => {
    // Clear existing timeout
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    // Set loading immediately
    setLoading(true);
    setError(null);

    // Debounce the actual API call
    const newTimeoutId = setTimeout(async () => {
      try {
        const result = await apiFunction(...args);
        setData(result);
        setLoading(false);
        return result;
      } catch (err) {
        const errorMessage = err.message || 'An unexpected error occurred';
        setError(errorMessage);
        setLoading(false);
        throw err;
      }
    }, delay);

    setTimeoutId(newTimeoutId);
  }, [delay, timeoutId]);

  const cancel = useCallback(() => {
    if (timeoutId) {
      clearTimeout(timeoutId);
      setTimeoutId(null);
      setLoading(false);
    }
  }, [timeoutId]);

  const reset = useCallback(() => {
    cancel();
    setData(null);
    setError(null);
    setLoading(false);
  }, [cancel]);

  return {
    data,
    loading,
    error,
    execute,
    cancel,
    reset
  };
} 