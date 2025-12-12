package com.possystem.dto;

import java.math.BigDecimal;

public class TransactionLineDTO {
    private Integer transactionLineId;
    private Integer itemId;
    private String itemType;
    private String itemName;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;
    
    public TransactionLineDTO() {}
    
    public TransactionLineDTO(Integer itemId, String itemType, String itemName, 
                             Integer quantity, BigDecimal unitPrice) {
        this.itemId = itemId;
        this.itemType = itemType;
        this.itemName = itemName;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.lineTotal = unitPrice.multiply(new BigDecimal(quantity));
    }
    
    // Getters and Setters
    public Integer getTransactionLineId() {
        return transactionLineId;
    }
    
    public void setTransactionLineId(Integer transactionLineId) {
        this.transactionLineId = transactionLineId;
    }
    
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
    
    public String getItemName() {
        return itemName;
    }
    
    public void setItemName(String itemName) {
        this.itemName = itemName;
    }
    
    public Integer getQuantity() {
        return quantity;
    }
    
    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
    
    public BigDecimal getUnitPrice() {
        return unitPrice;
    }
    
    public void setUnitPrice(BigDecimal unitPrice) {
        this.unitPrice = unitPrice;
    }
    
    public BigDecimal getLineTotal() {
        return lineTotal;
    }
    
    public void setLineTotal(BigDecimal lineTotal) {
        this.lineTotal = lineTotal;
    }
}
