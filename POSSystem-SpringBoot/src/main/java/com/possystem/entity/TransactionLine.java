package com.possystem.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "transaction_lines")
public class TransactionLine implements Serializable {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_line_id")
    private Integer transactionLineId;
    
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "transaction_id", nullable = false)
    private Transaction transaction;
    
    @Column(name = "item_id", nullable = false)
    private Integer itemId;
    
    @Column(name = "item_type", length = 20, nullable = false)
    private String itemType; // 'SALE' or 'RENTAL'
    
    @Column(name = "quantity", nullable = false)
    private Integer quantity;
    
    @Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;
    
    @Column(name = "line_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal lineTotal;
    
    @Column(name = "due_date")
    private LocalDate dueDate; // For RENTAL type
    
    @Column(name = "returned")
    private Boolean returned = false; // For RENTAL type
    
    @Column(name = "return_date")
    private LocalDate returnDate; // For RENTAL type
    
    @Column(name = "original_line_id")
    private Integer originalLineId; // For RETURN type
    
    public TransactionLine() {}
    
    public TransactionLine(Transaction transaction, Integer itemId, String itemType, 
                          Integer quantity, BigDecimal unitPrice) {
        this.transaction = transaction;
        this.itemId = itemId;
        this.itemType = itemType;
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
    
    public Transaction getTransaction() {
        return transaction;
    }
    
    public void setTransaction(Transaction transaction) {
        this.transaction = transaction;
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
    
    public LocalDate getDueDate() {
        return dueDate;
    }
    
    public void setDueDate(LocalDate dueDate) {
        this.dueDate = dueDate;
    }
    
    public Boolean getReturned() {
        return returned;
    }
    
    public void setReturned(Boolean returned) {
        this.returned = returned;
    }
    
    public LocalDate getReturnDate() {
        return returnDate;
    }
    
    public void setReturnDate(LocalDate returnDate) {
        this.returnDate = returnDate;
    }
    
    public Integer getOriginalLineId() {
        return originalLineId;
    }
    
    public void setOriginalLineId(Integer originalLineId) {
        this.originalLineId = originalLineId;
    }
    
    public ItemId getItemIdKey() {
        return new ItemId(itemId, itemType);
    }
    
    @Override
    public String toString() {
        return "TransactionLine{" +
                "transactionLineId=" + transactionLineId +
                ", itemId=" + itemId +
                ", itemType='" + itemType + '\'' +
                ", quantity=" + quantity +
                ", lineTotal=" + lineTotal +
                '}';
    }
}
