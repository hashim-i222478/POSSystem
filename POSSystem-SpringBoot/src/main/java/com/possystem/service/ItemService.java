package com.possystem.service;

import com.possystem.dto.ItemDTO;
import com.possystem.entity.Item;
import com.possystem.entity.ItemId;
import com.possystem.exception.ResourceNotFoundException;
import com.possystem.repository.ItemRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ItemService {
    
    @Autowired
    private ItemRepository itemRepository;
    
    /**
     * Get all SALE items
     */
    public List<ItemDTO> getAllSaleItems() {
        return itemRepository.findAllSaleItems()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all RENTAL items
     */
    public List<ItemDTO> getAllRentalItems() {
        return itemRepository.findAllRentalItems()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get a specific item by ID and type
     */
    public ItemDTO getItem(Integer itemId, String itemType) {
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Item not found: " + itemId + " (" + itemType + ")"));
        return convertToDTO(item);
    }
    
    /**
     * Get low stock items (<=5 units)
     */
    public List<ItemDTO> getLowStockItems() {
        return itemRepository.findLowStockItems()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Adjust item quantity (for inventory management)
     */
    public void adjustQuantity(Integer itemId, String itemType, Integer quantityAdjustment) {
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Item not found: " + itemId + " (" + itemType + ")"));
        
        int newQuantity = item.getQuantityOnHand() + quantityAdjustment;
        if (newQuantity < 0) {
            throw new IllegalArgumentException("Cannot reduce quantity below 0");
        }
        
        item.setQuantityOnHand(newQuantity);
        item.setUpdatedAt(LocalDateTime.now());
        itemRepository.save(item);
    }
    
    /**
     * Create a new item
     */
    public ItemDTO createItem(Integer itemId, String itemType, String name, BigDecimal unitPrice, Integer quantityOnHand) {
        ItemId id = new ItemId(itemId, itemType);
        Item item = new Item(itemId, itemType, name, unitPrice);
        if (quantityOnHand != null && quantityOnHand > 0) {
            item.setQuantityOnHand(quantityOnHand);
        }
        Item saved = itemRepository.save(item);
        return convertToDTO(saved);
    }
    
    /**
     * Update item details
     */
    public ItemDTO updateItem(Integer itemId, String itemType, String name, 
                             BigDecimal unitPrice, Boolean isActive) {
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Item not found: " + itemId + " (" + itemType + ")"));
        
        if (name != null) item.setName(name);
        if (unitPrice != null) item.setUnitPrice(unitPrice);
        if (isActive != null) item.setIsActive(isActive);
        item.setUpdatedAt(LocalDateTime.now());
        
        Item updated = itemRepository.save(item);
        return convertToDTO(updated);
    }
    
    /**
     * Verify item is in stock
     */
    public void verifyInStock(Integer itemId, String itemType, Integer quantity) {
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Item not found: " + itemId + " (" + itemType + ")"));
        
        if (item.getQuantityOnHand() < quantity) {
            throw new IllegalArgumentException("Insufficient stock for item: " + item.getName());
        }
    }
    
    /**
     * Delete an item
     */
    public void deleteItem(Integer itemId, String itemType) {
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Item not found: " + itemId + " (" + itemType + ")"));
        
        itemRepository.delete(item);
    }
    
    // Helper method to convert Item to DTO
    private ItemDTO convertToDTO(Item item) {
        return new ItemDTO(
                item.getItemId(),
                item.getItemType(),
                item.getName(),
                item.getUnitPrice(),
                item.getQuantityOnHand()
        );
    }
}
