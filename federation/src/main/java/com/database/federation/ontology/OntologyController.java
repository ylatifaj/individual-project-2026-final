package com.database.federation.ontology;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.database.federation.configurations.Protected;
import com.database.federation.utils.CategoryJson;
import com.database.federation.utils.ClassWithProperties;
import com.database.federation.utils.AccessControlRight;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.beans.factory.annotation.Autowired;

@RestController
@RequestMapping("/ontologies")
public class OntologyController {

  @Autowired
  private OntologyService ontologyService;

  /**
   * Validates category information before processing
   * 
   * @param categoryInfo - The category information to validate
   * @return Validation result with error message if invalid, null if valid
   */
  private String validateCategory(CategoryJson categoryInfo) {
    // Check if category name is provided and not empty
    if (categoryInfo.getCategoryName() == null || categoryInfo.getCategoryName().trim().isEmpty()) {
      return "Category name is required and cannot be empty";
    }
    
    // Check if category price is non-negative
    if (categoryInfo.getCategoryPrice() < 0) {
      return "Category price cannot be negative";
    }
    
    // Check if access control right is provided
    if (categoryInfo.getCategoryAccessControl() == null) {
      return "Access control right is required. Please select from: " + 
             String.join(", ", java.util.Arrays.stream(AccessControlRight.getAllRights())
                 .map(AccessControlRight::getDisplayName)
                 .toArray(String[]::new));
    }
    
    // All validations passed
    return null;
  }

  @GetMapping("/categories")
  public ResponseEntity<Object> getCategoriesOntology() {
    try {
      Path filePath = Paths.get(OntologyService.CATEGORY_ONTOLOGY_PATH).toAbsolutePath().normalize();
      Resource resource = new UrlResource(filePath.toUri());
      if (!resource.exists()) {
        return new ResponseEntity<>("Ontology doesnt exist", HttpStatus.NOT_FOUND);
      }
      return ResponseEntity.ok()
          .contentType(MediaType.APPLICATION_XML)
          .body(resource);
    } catch (Exception ex) {
      return new ResponseEntity<>("Failed to load ontology: " + ex.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Protected
  @PostMapping("/categories")
  public ResponseEntity<String> createNewCategory(@RequestAttribute("userAfm") String userAfm, @RequestBody CategoryJson categoryInfo) {
    try {
      // Validate category information before processing
      String validationError = validateCategory(categoryInfo);
      if (validationError != null) {
        return new ResponseEntity<>("Validation failed: " + validationError, HttpStatus.BAD_REQUEST);
      }

      ontologyService.addCategory(categoryInfo, userAfm);

      return new ResponseEntity<>("Category created successfully", HttpStatus.CREATED);
    } catch (Exception e) {
      e.printStackTrace();
      return new ResponseEntity<>("Failed to create category: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Protected
  @GetMapping("/categories/user")
  public ResponseEntity<List<CategoryJson>> getCategories(@RequestAttribute("userAfm") String userAfm) {
    try {

      List<CategoryJson> categories = ontologyService.getCategories(userAfm);

      return new ResponseEntity<>(categories, HttpStatus.OK);
    } catch (Exception e) {
      return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR );
    }
  }

  @GetMapping("/classesAndProperties")
    public ResponseEntity<List<ClassWithProperties>> getAllClassesAndProperties() {
        try{
            List<ClassWithProperties> result = ontologyService.getSchemaClassesAndProperties();

            return new ResponseEntity<>(result, HttpStatus.OK);
        }
        catch (Exception e){
            e.printStackTrace();
            System.err.println(e.getMessage());
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

  /**
   * Get all schema.org Organization subclasses (cached in memory)
   */
  @GetMapping("/organizationClasses")
  public ResponseEntity<List<String>> getOrganizationClasses() {
    try {
      List<String> classes = ontologyService.getOrganizationSubclasses();
      return new ResponseEntity<>(classes, HttpStatus.OK);
    } catch (Exception e) {
      e.printStackTrace();
      return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get Organization subclass tree
   */
  @GetMapping("/organizationTree")
  public ResponseEntity<List<Map<String, Object>>> getOrganizationTree() {
    try {
      List<Map<String, Object>> tree = ontologyService.getOrganizationTree();
      return new ResponseEntity<>(tree, HttpStatus.OK);
    } catch (Exception e) {
      e.printStackTrace();
      return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get Organization descendants (including the class itself)
   */
  @GetMapping("/organizationDescendants")
  public ResponseEntity<List<String>> getOrganizationDescendants(@RequestParam("class") String className) {
    try {
      List<String> classes = ontologyService.getOrganizationDescendants(className);
      return new ResponseEntity<>(classes, HttpStatus.OK);
    } catch (Exception e) {
      e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

  @PostMapping("/categories/reload")
  public ResponseEntity<String> reloadCategoriesOntology() {
    try {
      ontologyService.reloadCategoriesOntology();
      return ResponseEntity.ok("Categories ontology reloaded successfully");
    } catch (Exception e) {
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body("Failed to reload ontology: " + e.getMessage());
    }
  }
  
  @GetMapping("/categories/test")
  public ResponseEntity<String> testCategoryLookup() {
    try {
      // This is a test endpoint to verify that category lookup works
      // You can call this after creating a category to verify it's found
      return ResponseEntity.ok("Category lookup test endpoint ready. Create a category then test assignment.");
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
          .body("Test failed: " + e.getMessage());
    }
  }

  /**
   * Get all available access control rights for frontend dropdowns
   * 
   * @return List of all available access control rights with their details
   */
  @GetMapping("/access-control-rights")
  public ResponseEntity<List<AccessControlRightInfo>> getAccessControlRights() {
    try {
      List<AccessControlRightInfo> rights = java.util.Arrays.stream(AccessControlRight.getAllRights())
          .map(right -> new AccessControlRightInfo(
              right.getCode(),
              right.getDisplayName(),
              right.getDescription()
          ))
          .collect(java.util.stream.Collectors.toList());
      
      return ResponseEntity.ok(rights);
    } catch (Exception e) {
      e.printStackTrace();
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
    }
  }
  
  /**
   * Data transfer object for access control right information
   */
  public static class AccessControlRightInfo {
    private String code;
    private String displayName;
    private String description;
    
    public AccessControlRightInfo(String code, String displayName, String description) {
      this.code = code;
      this.displayName = displayName;
      this.description = description;
    }
    
    // Getters
    public String getCode() { return code; }
    public String getDisplayName() { return displayName; }
    public String getDescription() { return description; }
    
    // Setters
    public void setCode(String code) { this.code = code; }
    public void setDisplayName(String displayName) { this.displayName = displayName; }
    public void setDescription(String description) { this.description = description; }
  }
}
