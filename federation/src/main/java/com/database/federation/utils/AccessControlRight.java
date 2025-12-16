package com.database.federation.utils;

public enum AccessControlRight {
    
    READ_ONLY(
        "READ_ONLY",
        "Read-only (Access)", 
        "Data subject can view their personal data, but not change or delete it. Article 15 (Right of access)"
    ),
    
    READ_RECTIFY(
        "READ_RECTIFY",
        "Read+Rectify", 
        "Subject can view and request correction of inaccurate or incomplete data. Art. 16 (Right to Rectification)"
    ),
    
    ERASE(
        "ERASE",
        "Erase", 
        "Subject can request deletion of data in this category. Art. 17 (Right to erasure)"
    ),
 
    RESTRICT_PROCESSING(
        "RESTRICT_PROCESSING",
        "Restrict Processing", 
        "Subject can block use of the data (e.g. stop marketing use) without deleting it. Art. 18 (Restriction of Processing)"
    );
    
    // Instance fields to store enum properties
    private final String code;          // Internal system code
    private final String displayName;   
    private final String description;   
    

    AccessControlRight(String code, String displayName, String description) {
        this.code = code;
        this.displayName = displayName;
        this.description = description;
    }
    
  
    public String getCode() {
        return code;
    }

    public String getDisplayName() {
        return displayName;
    }
 
    public String getDescription() {
        return description;
    }
    

    public static AccessControlRight fromCode(String code) {
        if (code == null || code.trim().isEmpty()) {
            return null;
        }
        
        for (AccessControlRight right : AccessControlRight.values()) {
            if (right.getCode().equalsIgnoreCase(code.trim())) {
                return right;
            }
        }
        
        return null;
    }

    public static AccessControlRight fromDisplayName(String displayName) {
        if (displayName == null || displayName.trim().isEmpty()) {
            return null;
        }
        
        for (AccessControlRight right : AccessControlRight.values()) {
            if (right.getDisplayName().equalsIgnoreCase(displayName.trim())) {
                return right;
            }
        }
        
        return null;
    }
    

    public static AccessControlRight[] getAllRights() {
        return AccessControlRight.values();
    }
  
    @Override
    public String toString() {
        return displayName;
    }
}
