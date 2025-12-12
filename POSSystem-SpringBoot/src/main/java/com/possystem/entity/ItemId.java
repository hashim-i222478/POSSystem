package com.possystem.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class ItemId implements Serializable {
    
    @Column(name = "item_id", nullable = false)
    private Integer itemId;
    
    @Column(name = "item_type", length = 20, nullable = false)
    private String itemType; // 'SALE' or 'RENTAL'
    
    public ItemId() {}
    
    public ItemId(Integer itemId, String itemType) {
        this.itemId = itemId;
        this.itemType = itemType;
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
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ItemId itemId1 = (ItemId) o;
        return Objects.equals(itemId, itemId1.itemId) &&
                Objects.equals(itemType, itemId1.itemType);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(itemId, itemType);
    }
    
    @Override
    public String toString() {
        return "ItemId{" +
                "itemId=" + itemId +
                ", itemType='" + itemType + '\'' +
                '}';
    }
}
