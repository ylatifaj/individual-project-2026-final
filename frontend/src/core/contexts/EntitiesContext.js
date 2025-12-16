import React, { createContext, useState, useEffect } from 'react';

export const EntityContext = createContext();

/**
 * EntityProvider - Enhanced version with improved architecture
 * 
 * IMPROVEMENTS:
 * - Better error handling
 * - Loading states
 * - Cache invalidation
 * - More robust data fetching
 */
export const EntityProvider = ({ children }) => {
    const [entities, setEntities] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchEntities();
    }, []);

    /**
     * Fetch entities from localStorage or API
     */
    const fetchEntities = async () => {
        try {
            setLoading(true);
            setError(null);

            const localEntities = localStorage.getItem('entities');
            const cacheTimestamp = localStorage.getItem('entities_timestamp');
            const now = Date.now();
            const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

            // Check if we have fresh cached data
            if (localEntities && cacheTimestamp && (now - parseInt(cacheTimestamp)) < CACHE_DURATION) {
                console.log('Using cached entities');
                setEntities(JSON.parse(localEntities));
                setLoading(false);
                return;
            }

            // Fetch fresh data from API
            console.log('Fetching fresh entities from API');
            const { getClassesAndProperties } = await import('../api/client');
            
            // For now, we'll implement this when we create the entities API
            // const data = await getClassesAndProperties();
            
            // Temporary fallback to the old API import
            const { getClassesAndProperties: legacyGetClassesAndProperties } = await import('../../services/api');
            const data = await legacyGetClassesAndProperties();
            
            setEntities(data || []);
            
            // Cache the data with timestamp
            localStorage.setItem('entities', JSON.stringify(data || []));
            localStorage.setItem('entities_timestamp', now.toString());
            
        } catch (error) {
            console.error('Failed to fetch entities:', error);
            setError(error.message || 'Failed to load entities');
            
            // Fallback to cached data even if stale
            const localEntities = localStorage.getItem('entities');
            if (localEntities) {
                console.log('Using stale cached entities due to error');
                setEntities(JSON.parse(localEntities));
            }
        } finally {
            setLoading(false);
        }
    };

    /**
     * Get entity class by name
     */
    const getClass = (className) => {
        if (!className || !entities) {
            return null;
        }
        
        return entities.find(entity => entity.className === className) || null;
    };

    /**
     * Get all entity classes
     */
    const getAllClasses = () => {
        return entities || [];
    };

    /**
     * Refresh entities (force reload from API)
     */
    const refreshEntities = async () => {
        localStorage.removeItem('entities');
        localStorage.removeItem('entities_timestamp');
        await fetchEntities();
    };

    /**
     * Clear entities cache
     */
    const clearCache = () => {
        localStorage.removeItem('entities');
        localStorage.removeItem('entities_timestamp');
        setEntities([]);
    };

    const value = {
        entities,
        loading,
        error,
        getClass,
        getAllClasses,
        refreshEntities,
        clearCache
    };

    return (
        <EntityContext.Provider value={value}>
            {children}
        </EntityContext.Provider>
    );
}; 