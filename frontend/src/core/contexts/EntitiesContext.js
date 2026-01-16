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
    const [organizationClasses, setOrganizationClasses] = useState([]);
    const [organizationClassesLoading, setOrganizationClassesLoading] = useState(true);
    const [organizationClassesError, setOrganizationClassesError] = useState(null);
    const [organizationTree, setOrganizationTree] = useState([]);
    const [organizationTreeLoading, setOrganizationTreeLoading] = useState(true);
    const [organizationTreeError, setOrganizationTreeError] = useState(null);

    useEffect(() => {
        fetchEntities();
        fetchOrganizationClasses();
        fetchOrganizationTree();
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
     * Fetch organization subclasses from localStorage or API
     */
    const fetchOrganizationClasses = async () => {
        try {
            setOrganizationClassesLoading(true);
            setOrganizationClassesError(null);

            const localClasses = localStorage.getItem('organization_classes');
            const cacheTimestamp = localStorage.getItem('organization_classes_timestamp');
            const now = Date.now();
            const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

            if (localClasses && cacheTimestamp && (now - parseInt(cacheTimestamp)) < CACHE_DURATION) {
                console.log('Using cached organization classes');
                setOrganizationClasses(JSON.parse(localClasses));
                setOrganizationClassesLoading(false);
                return;
            }

            console.log('Fetching fresh organization classes from API');
            const { getOrganizationClasses: legacyGetOrganizationClasses } = await import('../../services/api');
            const data = await legacyGetOrganizationClasses();

            setOrganizationClasses(data || []);

            localStorage.setItem('organization_classes', JSON.stringify(data || []));
            localStorage.setItem('organization_classes_timestamp', now.toString());
        } catch (error) {
            console.error('Failed to fetch organization classes:', error);
            setOrganizationClassesError(error.message || 'Failed to load organization classes');

            const localClasses = localStorage.getItem('organization_classes');
            if (localClasses) {
                console.log('Using stale cached organization classes due to error');
                setOrganizationClasses(JSON.parse(localClasses));
            }
        } finally {
            setOrganizationClassesLoading(false);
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
     * Refresh organization classes (force reload from API)
     */
    const refreshOrganizationClasses = async () => {
        localStorage.removeItem('organization_classes');
        localStorage.removeItem('organization_classes_timestamp');
        await fetchOrganizationClasses();
    };

    /**
     * Clear entities cache
     */
    const clearCache = () => {
        localStorage.removeItem('entities');
        localStorage.removeItem('entities_timestamp');
        setEntities([]);
    };

    /**
     * Clear organization classes cache
     */
    const clearOrganizationClassesCache = () => {
        localStorage.removeItem('organization_classes');
        localStorage.removeItem('organization_classes_timestamp');
        setOrganizationClasses([]);
    };

    /**
     * Fetch organization tree (hierarchical) from localStorage or API
     */
    const fetchOrganizationTree = async () => {
        try {
            setOrganizationTreeLoading(true);
            setOrganizationTreeError(null);

            const localTree = localStorage.getItem('organization_tree');
            const cacheTimestamp = localStorage.getItem('organization_tree_timestamp');
            const now = Date.now();
            const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

            if (localTree && cacheTimestamp && (now - parseInt(cacheTimestamp)) < CACHE_DURATION) {
                setOrganizationTree(JSON.parse(localTree));
                setOrganizationTreeLoading(false);
                return;
            }

            const { getOrganizationTree: legacyGetOrganizationTree } = await import('../../services/api');
            const data = await legacyGetOrganizationTree();

            setOrganizationTree(data || []);
            localStorage.setItem('organization_tree', JSON.stringify(data || []));
            localStorage.setItem('organization_tree_timestamp', now.toString());
        } catch (error) {
            setOrganizationTreeError(error.message || 'Failed to load organization tree');
            const localTree = localStorage.getItem('organization_tree');
            if (localTree) {
                setOrganizationTree(JSON.parse(localTree));
            }
        } finally {
            setOrganizationTreeLoading(false);
        }
    };

    const refreshOrganizationTree = async () => {
        localStorage.removeItem('organization_tree');
        localStorage.removeItem('organization_tree_timestamp');
        await fetchOrganizationTree();
    };

    const clearOrganizationTreeCache = () => {
        localStorage.removeItem('organization_tree');
        localStorage.removeItem('organization_tree_timestamp');
        setOrganizationTree([]);
    };

    const value = {
        entities,
        loading,
        error,
        getClass,
        getAllClasses,
        refreshEntities,
        clearCache,
        organizationClasses,
        organizationClassesLoading,
        organizationClassesError,
        refreshOrganizationClasses,
        clearOrganizationClassesCache,
        organizationTree,
        organizationTreeLoading,
        organizationTreeError,
        refreshOrganizationTree,
        clearOrganizationTreeCache
    };

    return (
        <EntityContext.Provider value={value}>
            {children}
        </EntityContext.Provider>
    );
}; 