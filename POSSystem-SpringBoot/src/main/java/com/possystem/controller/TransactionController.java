package com.possystem.controller;

import com.possystem.dto.TransactionDTO;
import com.possystem.service.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/transactions")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"}, allowedHeaders = "*", methods = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE, RequestMethod.OPTIONS}, allowCredentials = "true", maxAge = 3600)
public class TransactionController {
    
    @Autowired
    private TransactionService transactionService;
    
    /**
     * Start a new SALE transaction
     */
    @PostMapping("/sale/start")
    public ResponseEntity<?> startSale(@RequestBody StartTransactionRequest request) {
        try {
            TransactionDTO transaction = transactionService.startSale(
                    request.getEmployeeId(),
                    request.getCustomerId()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Start a new RENTAL transaction
     */
    @PostMapping("/rental/start")
    public ResponseEntity<?> startRental(@RequestBody StartTransactionRequest request) {
        try {
            TransactionDTO transaction = transactionService.startRental(
                    request.getEmployeeId(),
                    request.getCustomerId()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Start a new RETURN transaction
     */
    @PostMapping("/return/start")
    public ResponseEntity<?> startReturn(@RequestBody StartReturnRequest request) {
        try {
            TransactionDTO transaction = transactionService.startReturn(
                    request.getEmployeeId(),
                    request.getOriginalTransactionId()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Get transaction by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getTransaction(@PathVariable Integer id) {
        try {
            TransactionDTO transaction = transactionService.getTransaction(id);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Add line item to transaction
     */
    @PostMapping("/{id}/items")
    public ResponseEntity<?> addLineItem(@PathVariable Integer id,
                                        @RequestBody AddLineItemRequest request) {
        try {
            TransactionDTO transaction = transactionService.addLineItem(
                    id,
                    request.getItemId(),
                    request.getItemType(),
                    request.getQuantity()
            );
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Remove line item from transaction
     */
    @DeleteMapping("/{id}/items/{lineId}")
    public ResponseEntity<?> removeLineItem(@PathVariable Integer id,
                                           @PathVariable Integer lineId) {
        try {
            TransactionDTO transaction = transactionService.removeLineItem(id, lineId);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Apply coupon to transaction
     */
    @PostMapping("/{id}/coupon")
    public ResponseEntity<?> applyCoupon(@PathVariable Integer id,
                                        @RequestBody ApplyCouponRequest request) {
        try {
            TransactionDTO transaction = transactionService.applyCoupon(id, request.getCouponCode());
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Complete transaction
     */
    @PostMapping("/{id}/complete")
    public ResponseEntity<?> completeTransaction(@PathVariable Integer id) {
        try {
            TransactionDTO transaction = transactionService.completeTransaction(id);
            return ResponseEntity.ok(transaction);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    /**
     * Get overdue rentals
     */
    @GetMapping("/rentals/overdue")
    public ResponseEntity<?> getOverdueRentals() {
        try {
            List<TransactionDTO> rentals = transactionService.getOverdueRentals();
            return ResponseEntity.ok(rentals);
        } catch (Exception e) {
            return errorResponse(e);
        }
    }
    
    // Helper method for error responses
    private ResponseEntity<?> errorResponse(Exception e) {
        Map<String, Object> error = new HashMap<>();
        error.put("success", false);
        error.put("message", e.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
    
    // Request DTOs
    public static class StartTransactionRequest {
        private Integer employeeId;
        private Integer customerId;
        
        public Integer getEmployeeId() { return employeeId; }
        public void setEmployeeId(Integer employeeId) { this.employeeId = employeeId; }
        public Integer getCustomerId() { return customerId; }
        public void setCustomerId(Integer customerId) { this.customerId = customerId; }
    }
    
    public static class StartReturnRequest {
        private Integer employeeId;
        private Integer originalTransactionId;
        
        public Integer getEmployeeId() { return employeeId; }
        public void setEmployeeId(Integer employeeId) { this.employeeId = employeeId; }
        public Integer getOriginalTransactionId() { return originalTransactionId; }
        public void setOriginalTransactionId(Integer originalTransactionId) { 
            this.originalTransactionId = originalTransactionId; 
        }
    }
    
    public static class AddLineItemRequest {
        private Integer itemId;
        private String itemType;
        private Integer quantity;
        
        public Integer getItemId() { return itemId; }
        public void setItemId(Integer itemId) { this.itemId = itemId; }
        public String getItemType() { return itemType; }
        public void setItemType(String itemType) { this.itemType = itemType; }
        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }
    
    public static class ApplyCouponRequest {
        private String couponCode;
        
        public String getCouponCode() { return couponCode; }
        public void setCouponCode(String couponCode) { this.couponCode = couponCode; }
    }
}
