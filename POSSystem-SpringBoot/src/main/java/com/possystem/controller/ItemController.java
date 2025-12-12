package com.possystem.controller;

import com.possystem.dto.ItemDTO;
import com.possystem.service.ItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/items")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"}, allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}, allowCredentials = "true", maxAge = 3600)
public class ItemController {
    
    @Autowired
    private ItemService itemService;
    
    /**
     * Get all SALE items
     */
    @GetMapping("/sale")
    public ResponseEntity<List<ItemDTO>> getSaleItems() {
        List<ItemDTO> items = itemService.getAllSaleItems();
        return ResponseEntity.ok(items);
    }
    
    /**
     * Get all RENTAL items
     */
    @GetMapping("/rental")
    public ResponseEntity<List<ItemDTO>> getRentalItems() {
        List<ItemDTO> items = itemService.getAllRentalItems();
        return ResponseEntity.ok(items);
    }
    
    /**
     * Get a specific item
     */
    @GetMapping("/{itemId}/{itemType}")
    public ResponseEntity<ItemDTO> getItem(@PathVariable Integer itemId, @PathVariable String itemType) {
        ItemDTO item = itemService.getItem(itemId, itemType);
        return ResponseEntity.ok(item);
    }
    
    /**
     * Get low stock items
     */
    @GetMapping("/stock/low")
    public ResponseEntity<List<ItemDTO>> getLowStockItems() {
        List<ItemDTO> items = itemService.getLowStockItems();
        return ResponseEntity.ok(items);
    }
    
    /**
     * Create new item (Admin only)
     */
    @PostMapping
    public ResponseEntity<?> createItem(@RequestBody CreateItemRequest request) {
        try {
            ItemDTO item = itemService.createItem(
                    request.getItemId(),
                    request.getItemType(),
                    request.getName(),
                    request.getUnitPrice(),
                    request.getQuantityOnHand()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(item);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    /**
     * Update item (Admin only)
     */
    @PutMapping("/{itemId}/{itemType}")
    public ResponseEntity<?> updateItem(@PathVariable Integer itemId, 
                                       @PathVariable String itemType,
                                       @RequestBody UpdateItemRequest request) {
        try {
            ItemDTO item = itemService.updateItem(
                    itemId,
                    itemType,
                    request.getName(),
                    request.getUnitPrice(),
                    request.getIsActive()
            );
            return ResponseEntity.ok(item);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    /**
     * Adjust item quantity (Admin only)
     */
    @PostMapping("/{itemId}/{itemType}/adjust")
    public ResponseEntity<?> adjustQuantity(@PathVariable Integer itemId,
                                           @PathVariable String itemType,
                                           @RequestBody AdjustQuantityRequest request) {
        try {
            itemService.adjustQuantity(itemId, itemType, request.getQuantityAdjustment());
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Quantity adjusted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    /**
     * Delete item (Admin only)
     */
    @DeleteMapping("/{itemId}/{itemType}")
    public ResponseEntity<?> deleteItem(@PathVariable Integer itemId,
                                       @PathVariable String itemType) {
        try {
            itemService.deleteItem(itemId, itemType);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Item deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }
    
    // Request DTOs
    public static class CreateItemRequest {
        private Integer itemId;
        private String itemType;
        private String name;
        private BigDecimal unitPrice;
        private Integer quantityOnHand;
        
        public Integer getItemId() { return itemId; }
        public void setItemId(Integer itemId) { this.itemId = itemId; }
        public String getItemType() { return itemType; }
        public void setItemType(String itemType) { this.itemType = itemType; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public Integer getQuantityOnHand() { return quantityOnHand; }
        public void setQuantityOnHand(Integer quantityOnHand) { this.quantityOnHand = quantityOnHand; }
    }
    
    public static class UpdateItemRequest {
        private String name;
        private BigDecimal unitPrice;
        private Boolean isActive;
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public Boolean getIsActive() { return isActive; }
        public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    }
    
    public static class AdjustQuantityRequest {
        private Integer quantityAdjustment;
        
        public Integer getQuantityAdjustment() { return quantityAdjustment; }
        public void setQuantityAdjustment(Integer quantityAdjustment) { this.quantityAdjustment = quantityAdjustment; }
    }
}
