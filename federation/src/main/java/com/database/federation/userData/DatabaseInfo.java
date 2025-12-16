package com.database.federation.userData;

import java.util.List;

/**
 * DatabaseInfo - Lightweight database information for frontend display
 * 
 * PURPOSE: Provide minimal database details for UI dropdowns and selection
 * USAGE: Used by Data Subjects to see which databases contain their personal data
 */
public class DatabaseInfo {
    private String databaseId;
    private String companyName;
    private String databaseType;
    private List<String> entityNames;
    
    public DatabaseInfo() {
    }
    
    public DatabaseInfo(String databaseId, String companyName, String databaseType) {
        this.databaseId = databaseId;
        this.companyName = companyName;
        this.databaseType = databaseType;
    }
    
    public DatabaseInfo(String databaseId, String companyName, String databaseType, List<String> entityNames) {
        this.databaseId = databaseId;
        this.companyName = companyName;
        this.databaseType = databaseType;
        this.entityNames = entityNames;
    }
    
    public String getDatabaseId() {
        return databaseId;
    }
    
    public void setDatabaseId(String databaseId) {
        this.databaseId = databaseId;
    }
    
    public String getCompanyName() {
        return companyName;
    }
    
    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }
    
    public String getDatabaseType() {
        return databaseType;
    }
    
    public void setDatabaseType(String databaseType) {
        this.databaseType = databaseType;
    }
    
    public List<String> getEntityNames() {
        return entityNames;
    }
    
    public void setEntityNames(List<String> entityNames) {
        this.entityNames = entityNames;
    }
    
    @Override
    public String toString() {
        return "DatabaseInfo{" +
                "databaseId='" + databaseId + '\'' +
                ", companyName='" + companyName + '\'' +
                ", databaseType='" + databaseType + '\'' +
                ", entityNames=" + entityNames +
                '}';
    }
} 