package com.database.federation.utils;

import java.util.List;

public class DatabaseForm {

  private String id;
  private String url;
  private int port;
  private String dbName;
  private String dbType;
  private String companyName;
  private String companyId; 
  private String controllerAfm; // NEW: Tracks which controller is creating this database
  private String organizationClass; // Optional schema.org organization subclass mapping
  private List<Collection> collections;

  public String getId() {
    return id;
  }

  public void setId(String id){
    this.id = id;
  }

  public String getUrl() {
    return url;
  }

  public void setUrl(String url) {
    this.url = url;
  }

  public int getPort() {
    return port;
  }

  public void setPort(int port) {
    this.port = port;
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

  public String getCompanyId() {
    return companyId;
  }

  public void setCompanyId(String companyId) {
    this.companyId = companyId;
  }

  public String getControllerAfm() {
    return controllerAfm;
  }

  public void setControllerAfm(String controllerAfm) {
    this.controllerAfm = controllerAfm;
  }

  public String getOrganizationClass() {
    return organizationClass;
  }

  public void setOrganizationClass(String organizationClass) {
    this.organizationClass = organizationClass;
  }

  public List<Collection> getCollections() {
    return collections;
  }

  public void setCollections(List<Collection> collections) {
    this.collections = collections;
  }

  
}
