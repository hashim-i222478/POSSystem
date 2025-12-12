package com.possystem.service;

import com.possystem.dto.TransactionDTO;
import com.possystem.dto.TransactionLineDTO;
import com.possystem.entity.*;
import com.possystem.exception.InvalidCouponException;
import com.possystem.exception.InvalidTransactionException;
import com.possystem.exception.ResourceNotFoundException;
import com.possystem.repository.*;
import com.possystem.util.PriceCalculator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class TransactionService {
    
    @Autowired
    private TransactionRepository transactionRepository;
    
    @Autowired
    private TransactionLineRepository transactionLineRepository;
    
    @Autowired
    private ItemRepository itemRepository;
    
    @Autowired
    private CouponRepository couponRepository;
    
    @Autowired
    private EmployeeRepository employeeRepository;
    
    @Autowired
    private CustomerRepository customerRepository;
    
    /**
     * Start a new SALE transaction
     */
    @Transactional
    public TransactionDTO startSale(Integer employeeId, Integer customerId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        
        Customer customer = null;
        if (customerId != null) {
            customer = customerRepository.findById(customerId)
                    .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));
        }
        
        Transaction transaction = new Transaction("SALE", employee);
        transaction.setCustomer(customer);
        Transaction saved = transactionRepository.save(transaction);
        
        return convertToDTO(saved);
    }
    
    /**
     * Start a new RENTAL transaction
     */
    @Transactional
    public TransactionDTO startRental(Integer employeeId, Integer customerId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found: " + customerId));
        
        Transaction transaction = new Transaction("RENTAL", employee);
        transaction.setCustomer(customer);
        Transaction saved = transactionRepository.save(transaction);
        
        return convertToDTO(saved);
    }
    
    /**
     * Start a new RETURN transaction
     */
    @Transactional
    public TransactionDTO startReturn(Integer employeeId, Integer originalTransactionId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        
        Transaction original = transactionRepository.findById(originalTransactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Original transaction not found: " + originalTransactionId));
        
        Transaction transaction = new Transaction("RETURN", employee);
        transaction.setCustomer(original.getCustomer());
        transaction.setOriginalTransactionId(originalTransactionId);
        Transaction saved = transactionRepository.save(transaction);
        
        return convertToDTO(saved);
    }
    
    /**
     * Add a line item to a transaction
     */
    @Transactional
    public TransactionDTO addLineItem(Integer transactionId, Integer itemId, String itemType, Integer quantity) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        
        if (!"PENDING".equals(transaction.getStatus())) {
            throw new InvalidTransactionException("Cannot add items to a completed transaction");
        }
        
        Item item = itemRepository.findByItemIdAndType(itemId, itemType)
                .orElseThrow(() -> new ResourceNotFoundException("Item not found: " + itemId + " (" + itemType + ")"));
        
        // Verify stock availability
        if (item.getQuantityOnHand() < quantity) {
            throw new InvalidTransactionException("Insufficient stock for item: " + item.getName());
        }
        
        // Check if item already exists in transaction
        TransactionLine existingLine = transaction.getLines().stream()
                .filter(line -> itemId.equals(line.getItemId()) && itemType.equals(line.getItemType()))
                .findFirst()
                .orElse(null);
        
        if (existingLine != null) {
            // Update quantity of existing line
            existingLine.setQuantity(existingLine.getQuantity() + quantity);
            existingLine.setLineTotal(item.getUnitPrice().multiply(new java.math.BigDecimal(existingLine.getQuantity())));
            transactionLineRepository.save(existingLine);
        } else {
            // Create new transaction line
            TransactionLine line = new TransactionLine(transaction, itemId, itemType, quantity, item.getUnitPrice());
            transaction.getLines().add(line);
            transactionLineRepository.save(line);
        }
        
        // Calculate totals for display
        BigDecimal subtotal = transaction.getLines().stream()
                .map(TransactionLine::getLineTotal)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        
        if (transaction.getCoupon() != null) {
            subtotal = PriceCalculator.applyDiscount(subtotal, transaction.getCoupon().getDiscountRate());
        }
        
        BigDecimal tax = PriceCalculator.calculateTax(subtotal);
        BigDecimal total = subtotal.add(tax);
        
        // Set temporary calculated values for DTO conversion only
        transaction.setSubtotal(subtotal);
        transaction.setTaxAmount(tax);
        transaction.setTotalAmount(total);
        
        // Convert to DTO (which will include the calculated amounts)
        TransactionDTO dto = convertToDTO(transaction);
        
        // Clear the amounts from the entity to prevent Hibernate from updating them
        transaction.setSubtotal(null);
        transaction.setTaxAmount(null);
        transaction.setTotalAmount(null);
        
        return dto;
    }
    
    /**
     * Remove a line item from a transaction
     */
    @Transactional
    public TransactionDTO removeLineItem(Integer transactionId, Integer transactionLineId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        
        if (!"PENDING".equals(transaction.getStatus())) {
            throw new InvalidTransactionException("Cannot remove items from a completed transaction");
        }
        
        TransactionLine line = transactionLineRepository.findById(transactionLineId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction line not found: " + transactionLineId));
        
        if (!line.getTransaction().getTransactionId().equals(transactionId)) {
            throw new InvalidTransactionException("Line item does not belong to this transaction");
        }
        
        // Remove the line from transaction's collection
        transaction.getLines().remove(line);
        transactionLineRepository.delete(line);
        
        // Calculate totals for display
        BigDecimal subtotal = transaction.getLines().stream()
                .map(TransactionLine::getLineTotal)
                .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
        
        if (transaction.getCoupon() != null) {
            subtotal = PriceCalculator.applyDiscount(subtotal, transaction.getCoupon().getDiscountRate());
        }
        
        BigDecimal tax = PriceCalculator.calculateTax(subtotal);
        BigDecimal total = subtotal.add(tax);
        
        // Set temporary calculated values for DTO conversion only
        transaction.setSubtotal(subtotal);
        transaction.setTaxAmount(tax);
        transaction.setTotalAmount(total);
        
        // Convert to DTO (which will include the calculated amounts)
        TransactionDTO dto = convertToDTO(transaction);
        
        // Clear the amounts from the entity to prevent Hibernate from updating them
        transaction.setSubtotal(null);
        transaction.setTaxAmount(null);
        transaction.setTotalAmount(null);
        
        return dto;
    }
    
    /**
     * Apply a coupon to a transaction
     */
    @Transactional
    public TransactionDTO applyCoupon(Integer transactionId, String couponCode) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        
        Coupon coupon = couponRepository.findByCode(couponCode)
                .orElseThrow(() -> new InvalidCouponException("Coupon not found: " + couponCode));
        
        if (!coupon.isValid()) {
            throw new InvalidCouponException("Coupon is not valid or has expired");
        }
        
        transaction.setCoupon(coupon);
        
        // For PENDING transactions, don't persist - just calculate for display
        if ("PENDING".equals(transaction.getStatus())) {
            BigDecimal subtotal = transaction.getLines().stream()
                    .map(TransactionLine::getLineTotal)
                    .reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add);
            
            subtotal = PriceCalculator.applyDiscount(subtotal, coupon.getDiscountRate());
            BigDecimal tax = PriceCalculator.calculateTax(subtotal);
            BigDecimal total = subtotal.add(tax);
            
            transaction.setSubtotal(subtotal);
            transaction.setTaxAmount(tax);
            transaction.setTotalAmount(total);
            
            TransactionDTO dto = convertToDTO(transaction);
            
            // Clear amounts to prevent Hibernate update
            transaction.setSubtotal(null);
            transaction.setTaxAmount(null);
            transaction.setTotalAmount(null);
            
            return dto;
        } else {
            // For non-PENDING, recalculate and save
            recalculateTransactionTotals(transaction);
            return convertToDTO(transaction);
        }
    }
    
    /**
     * Complete a transaction and update inventory
     */
    @Transactional
    public TransactionDTO completeTransaction(Integer transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        
        if (!"PENDING".equals(transaction.getStatus())) {
            throw new InvalidTransactionException("Transaction is not in PENDING status");
        }
        
        if (transaction.getLines().isEmpty()) {
            throw new InvalidTransactionException("Cannot complete a transaction with no line items");
        }
        
        // Mark transaction as completed BEFORE calculating totals
        transaction.setStatus("COMPLETED");
        transaction.setCompletedAt(LocalDateTime.now());
        
        // Now recalculate totals - they will be persisted because status is COMPLETED
        recalculateTransactionTotals(transaction);
        
        // Update inventory
        for (TransactionLine line : transaction.getLines()) {
            Item item = itemRepository.findByItemIdAndType(line.getItemId(), line.getItemType())
                    .orElseThrow(() -> new ResourceNotFoundException("Item not found"));
            
            item.setQuantityOnHand(item.getQuantityOnHand() - line.getQuantity());
            itemRepository.save(item);
        }
        
        // Update coupon usage if applied
        if (transaction.getCoupon() != null) {
            Coupon coupon = transaction.getCoupon();
            coupon.setTimesUsed(coupon.getTimesUsed() + 1);
            couponRepository.save(coupon);
        }
        
        Transaction completed = transactionRepository.save(transaction);
        
        return convertToDTO(completed);
    }
    
    /**
     * Recalculate subtotal and total with tax and coupon
     * For PENDING transactions: calculates and includes in DTO but doesn't persist amounts to DB
     * For COMPLETED/CANCELLED: calculates and persists to DB
     */
    private void recalculateTransactionTotals(Transaction transaction) {
        BigDecimal subtotal = transaction.getLines().stream()
                .map(TransactionLine::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Apply coupon discount if present
        if (transaction.getCoupon() != null) {
            subtotal = PriceCalculator.applyDiscount(subtotal, transaction.getCoupon().getDiscountRate());
        }
        
        BigDecimal tax = PriceCalculator.calculateTax(subtotal);
        BigDecimal total = subtotal.add(tax);
        
        // For PENDING transactions, only update amounts in memory for DTO
        // Do NOT persist amounts to DB (constraint requires NULL for PENDING)
        if ("PENDING".equals(transaction.getStatus())) {
            // Temporarily set in-memory values for DTO conversion only
            transaction.setSubtotal(subtotal);
            transaction.setTaxAmount(tax);
            transaction.setTotalAmount(total);
            // Store these calculated values temporarily (for use in convertToDTO)
            // They will be cleared before any flush
        } else {
            // For completed/cancelled transactions, persist the amounts
            transaction.setSubtotal(subtotal);
            transaction.setTaxAmount(tax);
            transaction.setTotalAmount(total);
            transactionRepository.save(transaction);
        }
    }
    
    /**
     * Get transaction by ID
     */
    public TransactionDTO getTransaction(Integer transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found: " + transactionId));
        return convertToDTO(transaction);
    }
    
    /**
     * Get all overdue rentals
     */
    public List<TransactionDTO> getOverdueRentals() {
        return transactionRepository.findOverdueRentals()
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    // Helper method to convert Transaction to DTO
    private TransactionDTO convertToDTO(Transaction transaction) {
        TransactionDTO dto = new TransactionDTO();
        dto.setTransactionId(transaction.getTransactionId());
        dto.setTransactionType(transaction.getTransactionType());
        dto.setStatus(transaction.getStatus());
        
        if (transaction.getCustomer() != null) {
            dto.setCustomerId(transaction.getCustomer().getCustomerId());
            dto.setCustomerPhone(transaction.getCustomer().getPhone());
        }
        
        if (transaction.getEmployee() != null) {
            dto.setEmployeeId(transaction.getEmployee().getEmployeeId());
            dto.setEmployeeUsername(transaction.getEmployee().getUsername());
        }
        
        if (transaction.getCoupon() != null) {
            dto.setCouponId(transaction.getCoupon().getCouponId());
            dto.setCouponCode(transaction.getCoupon().getCode());
        }
        
        dto.setStartedAt(transaction.getStartedAt());
        dto.setCompletedAt(transaction.getCompletedAt());
        dto.setSubtotal(transaction.getSubtotal());
        dto.setTaxAmount(transaction.getTaxAmount());
        dto.setTotalAmount(transaction.getTotalAmount());
        
        List<TransactionLineDTO> lineDTOs = transaction.getLines().stream()
                .map(line -> {
                    TransactionLineDTO lineDTO = new TransactionLineDTO();
                    lineDTO.setTransactionLineId(line.getTransactionLineId());
                    lineDTO.setItemId(line.getItemId());
                    lineDTO.setItemType(line.getItemType());
                    lineDTO.setQuantity(line.getQuantity());
                    lineDTO.setUnitPrice(line.getUnitPrice());
                    lineDTO.setLineTotal(line.getLineTotal());
                    
                    // Fetch and set item name
                    try {
                        Item item = itemRepository.findByItemIdAndType(line.getItemId(), line.getItemType())
                                .orElse(null);
                        lineDTO.setItemName(item != null ? item.getName() : "Unknown Item");
                    } catch (Exception e) {
                        lineDTO.setItemName("Unknown Item");
                    }
                    
                    return lineDTO;
                })
                .collect(Collectors.toList());
        
        dto.setLines(lineDTOs);
        
        return dto;
    }
}
