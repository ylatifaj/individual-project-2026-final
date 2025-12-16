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
}
