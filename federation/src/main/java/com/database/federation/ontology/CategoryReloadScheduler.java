package com.database.federation.ontology;

import java.io.File;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

/**
 * Automatically monitors the categories.owl file for changes and reloads the ontology when needed.
 * This ensures that newly created categories are immediately available for assignment operations.
 */
@Service
public class CategoryReloadScheduler {
    
    @Autowired
    private OntologyService ontologyService;
    
    private long lastModified = 0;
    
    /**
     * Checks every 5 seconds if the categories.owl file has been modified
     * and automatically reloads the ontology if changes are detected.
     */
    @Scheduled(fixedDelay = 5000) // Check every 5 seconds
    public void checkForChanges() {
        try {
            File categoriesFile = new File("./ontologies/" + OntologyService.CATEGORY_ONTOLOGY_PATH.substring(2));
            
            if (!categoriesFile.exists()) {
                return; // File doesn't exist yet
            }
            
            long currentModified = categoriesFile.lastModified();
            
            // Only reload if file has been modified since last check
            if (currentModified > lastModified && lastModified > 0) {
                // Wait a bit to ensure file write is complete
                Thread.sleep(500);
                
                ontologyService.reloadCategoriesOntology();
                System.out.println("Auto-reloaded categories ontology due to file change");
            }
            
            lastModified = currentModified;
            
        } catch (Exception e) {
            System.err.println("Auto-reload check failed: " + e.getMessage());
            // Don't throw exception - just log and continue checking
        }
    }
    
    /**
     * Initialize the last modified timestamp when the service starts
     */
    public void initialize() {
        try {
            File categoriesFile = new File("./ontologies/" + OntologyService.CATEGORY_ONTOLOGY_PATH.substring(2));
            if (categoriesFile.exists()) {
                lastModified = categoriesFile.lastModified();
                System.out.println("CategoryReloadScheduler initialized with last modified: " + lastModified);
            }
        } catch (Exception e) {
            System.err.println("Failed to initialize CategoryReloadScheduler: " + e.getMessage());
        }
    }
} 