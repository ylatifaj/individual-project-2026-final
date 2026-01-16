package com.database.federation.database;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import com.database.federation.utils.DatabaseForm;

@Document(collection = "databases")
public class DatabaseModel {

  @Id
  private String id;
  private String url;
  private String dbName;
  private String dbType;
  private String companyName;
  private String controllerAfm;
  private String username;
  private String password;
  private String organizationClass;

  public DatabaseModel() {
  }

  public DatabaseModel(DatabaseForm form) {
    this.url = form.getUrl();
    this.dbName = form.getDbName();
    this.dbType = form.getDbType();
    this.companyName = form.getCompanyName();
    this.organizationClass = form.getOrganizationClass();
  }


  public String getId() {
    return id;
  }

  public void setId(String id) {
    this.id = id;
  }

  public String getUrl() {
    return url;
  }

  public void setUrl(String url) {
    this.url = url;
  }

  public String getDbName() {
    return dbName;
  }

  public void setDbName(String dbName) {
    this.dbName = dbName;
  }

  public String getDbType() {
    return dbType;
  }

  public void setDbType(String dbType) {
    this.dbType = dbType;
  }

  public String getCompanyName() {
    return companyName;
  }

  public void setCompanyName(String companyName) {
    this.companyName = companyName;
  }

  public String getControllerAfm() {
    return controllerAfm;
  }

  public void setControllerAfm(String controllerAfm) {
    this.controllerAfm = controllerAfm;
  }

  public String getUsername() {
    return username;
  }

  public void setUsername(String username) {
    this.username = username;
  }

  public String getPassword() {
    return password;
  }

  public void setPassword(String password) {
    this.password = password;
  }

  public String getOrganizationClass() {
    return organizationClass;
  }

  public void setOrganizationClass(String organizationClass) {
    this.organizationClass = organizationClass;
  }

}
