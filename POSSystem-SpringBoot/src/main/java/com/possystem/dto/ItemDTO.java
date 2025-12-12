package com.possystem.dto;

import java.math.BigDecimal;

public class ItemDTO {
    private Integer itemId;
    private String itemType;
    private String name;
    private BigDecimal unitPrice;
    private Integer quantityOnHand;
    private Boolean isActive;
    
    public ItemDTO() {}
    
    public ItemDTO(Integer itemId, String itemType, String name, BigDecimal unitPrice, Integer quantityOnHand) {
        this.itemId = itemId;
        this.itemType = itemType;
        this.name = name;
        this.unitPrice = unitPrice;
        this.quantityOnHand = quantityOnHand;
        this.isActive = true;
    }
    
    // Getters and Setters
    public Integer getItemId() {
        return itemId;
    }
    
    public void setItemId(Integer itemId) {
        this.itemId = itemId;
    }
    
    public String getItemType() {
        return itemType;
    }
    
    public void setItemType(String itemType) {
        this.itemType = itemType;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public BigDecimal getUnitPrice() {
        return unitPrice;
    }
    
    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }
    
    public Integer getQuantityOnHand() {
        return quantityOnHand;
    }
    
    public void setQuantityOnHand(Integer quantityOnHand) {
        this.quantityOnHand = quantityOnHand;
    }
    
    public Boolean getIsActive() {
        return isActive;
    }
    
    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
