package com.possystem.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "items")
public class Item implements Serializable {
    
    @EmbeddedId
    private ItemId id;
    
    @Column(name = "name", length = 200, nullable = false)
    private String name;
    
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;
    
    @Column(name = "quantity_on_hand", nullable = false)
    private Integer quantityOnHand = 0;
    
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public Item() {
        this.id = new ItemId();
    }
    
    public Item(Integer itemId, String itemType, String name, BigDecimal unitPrice) {
        this.id = new ItemId(itemId, itemType);
        this.name = name;
        this.unitPrice = unitPrice;
        this.quantityOnHand = 0;
        this.isActive = true;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public ItemId getId() {
        return id;
    }
    
    public void setId(ItemId id) {
        this.id = id;
    }
    
    public Integer getItemId() {
        return id != null ? id.getItemId() : null;
    }
    
    public String getItemType() {
        return id != null ? id.getItemType() : null;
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
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public boolean isSaleItem() {
        return "SALE".equals(getItemType());
    }
    
    public boolean isRentalItem() {
        return "RENTAL".equals(getItemType());
    }
    
    @Override
    public String toString() {
        return "Item{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", unitPrice=" + unitPrice +
                ", quantityOnHand=" + quantityOnHand +
                ", isActive=" + isActive +
                '}';
    }
}
