package com.database.federation.utils;

public class CategoryJson {
    private String categoryName;
    private double categoryPrice;
    private AccessControlRight categoryAccessControl;

  
    public CategoryJson(String categoryName, double categoryPrice, AccessControlRight categoryAccessControl) {
        this.categoryName = categoryName;
        this.categoryPrice = categoryPrice;
        this.categoryAccessControl = categoryAccessControl;
    }

    public CategoryJson() {}


    public String getCategoryName() {
        return categoryName;
    }
    
    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }
    

    public double getCategoryPrice() {
        return categoryPrice;
    }
    
    public void setCategoryPrice(double categoryPrice) {
        this.categoryPrice = categoryPrice;
    }

    public AccessControlRight getCategoryAccessControl() {
        return categoryAccessControl;
    }
    
    public void setCategoryAccessControl(AccessControlRight categoryAccessControl) {
        this.categoryAccessControl = categoryAccessControl;
    }

    public String getCategoryAccessControlCode() {
        return categoryAccessControl != null ? categoryAccessControl.getCode() : null;
    }

    public String getCategoryAccessControlDisplayName() {
        return categoryAccessControl != null ? categoryAccessControl.getDisplayName() : null;
    }

    public String getCategoryAccessControlDescription() {
        return categoryAccessControl != null ? categoryAccessControl.getDescription() : null;
    }

    public void setCategoryAccessControlFromCode(String accessControlCode) {
        this.categoryAccessControl = AccessControlRight.fromCode(accessControlCode);
    }

    public void setCategoryAccessControlFromDisplayName(String displayName) {
        this.categoryAccessControl = AccessControlRight.fromDisplayName(displayName);
    }
}
