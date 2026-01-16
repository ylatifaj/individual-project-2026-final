package com.database.federation.database;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class DatabaseService {

  private final DatabaseRepository repository;

  @Autowired
  public DatabaseService(DatabaseRepository repository) {
    this.repository = repository;
  }

  public List<DatabaseModel> getAllDatabases() {
    return repository.findAll();
  }

  public DatabaseModel addDatabase(DatabaseModel database) {
    return repository.save(database);
  }

  public DatabaseModel findDatabaseById(String id) {
    return repository.findById(id).orElse(null);
  }

  public void deleteDatabaseById(String id) {
    Optional<DatabaseModel> databaseOptional = repository.findById(id);
    if (databaseOptional.isPresent()) {
      repository.deleteById(id);
    } else {
      throw new RuntimeException("Database not found with id: " + id);
    }
  }

  /**
   * Get databases by controller AFM
   * CONTROLLER OWNERSHIP: Returns only databases created by the specified controller
   * 
   * @param controllerAfm The controller's AFM
   * @return List of databases created by the controller
   */
  public List<DatabaseModel> getDatabasesByController(String controllerAfm) {
    List<DatabaseModel> allDatabases = repository.findAll();
    return allDatabases.stream()
        .filter(db -> controllerAfm.equals(db.getControllerAfm()))
        .collect(Collectors.toList());
  }

  /**
   * Get databases by organization class (schema.org subclass)
   * If organizationClass is null/empty, returns empty list to avoid unbounded fetch.
   */
  public List<DatabaseModel> getDatabasesByOrganizationClass(String organizationClass) {
    if (organizationClass == null || organizationClass.trim().isEmpty()) {
      return List.of();
    }
    String target = organizationClass.trim();
    return repository.findAll().stream()
        .filter(db -> target.equalsIgnoreCase(db.getOrganizationClass()))
        .collect(Collectors.toList());
  }

  /**
   * Get databases by a set of organization classes (case-insensitive exact match)
   */
  public List<DatabaseModel> getDatabasesByOrganizationClasses(List<String> organizationClasses) {
    if (organizationClasses == null || organizationClasses.isEmpty()) {
      return List.of();
    }
    List<String> normalized = organizationClasses.stream()
        .filter(s -> s != null && !s.trim().isEmpty())
        .map(String::trim)
        .map(String::toLowerCase)
        .collect(Collectors.toList());
    if (normalized.isEmpty()) {
      return List.of();
    }
    return repository.findAll().stream()
        .filter(db -> db.getOrganizationClass() != null && normalized.contains(db.getOrganizationClass().toLowerCase()))
        .collect(Collectors.toList());
  }
}
