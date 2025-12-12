package com.possystem.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "transactions")
public class Transaction implements Serializable {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "transaction_id")
    private Integer transactionId;
    
    @Column(name = "transaction_type", length = 20, nullable = false)
    private String transactionType; // 'SALE', 'RENTAL', 'RETURN'
    
    @Column(name = "status", length = 20, nullable = false)
    private String status = "PENDING"; // 'PENDING', 'COMPLETED', 'CANCELLED'
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "customer_id")
    private Customer customer;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "coupon_id")
    private Coupon coupon;
    
    @Column(name = "original_transaction_id")
    private Integer originalTransactionId; // For RETURN type
    
    @Column(name = "started_at", nullable = false, updatable = false)
    private LocalDateTime startedAt;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "subtotal", nullable = true, precision = 10, scale = 2)
    private BigDecimal subtotal;
    
    @Column(name = "tax_amount", nullable = true, precision = 10, scale = 2)
    private BigDecimal taxAmount;
    
    @Column(name = "total_amount", nullable = true, precision = 10, scale = 2)
    private BigDecimal totalAmount;
    
    @Column(name = "notes", length = 500)
    private String notes;
    
    @OneToMany(mappedBy = "transaction", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<TransactionLine> lines = new ArrayList<>();
    
    public Transaction() {
        this.startedAt = LocalDateTime.now();
        this.status = "PENDING";
    }
    
    public Transaction(String transactionType, Employee employee) {
        this.transactionType = transactionType;
        this.employee = employee;
        this.startedAt = LocalDateTime.now();
        this.status = "PENDING";
    }
    
    // Getters and Setters
    public Integer getTransactionId() {
        return transactionId;
    }
    
    public void setTransactionId(Integer transactionId) {
        this.transactionId = transactionId;
    }
    
    public String getTransactionType() {
        return transactionType;
    }
    
    public void setTransactionType(String transactionType) {
        this.transactionType = transactionType;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public Customer getCustomer() {
        return customer;
    }
    
    public void setCustomer(Customer customer) {
        this.customer = customer;
    }
    
    public Employee getEmployee() {
        return employee;
    }
    
    public void setEmployee(Employee employee) {
        this.employee = employee;
    }
    
    public Coupon getCoupon() {
        return coupon;
    }
    
    public void setCoupon(Coupon coupon) {
        this.coupon = coupon;
    }
    
    public Integer getOriginalTransactionId() {
        return originalTransactionId;
    }
    
    public void setOriginalTransactionId(Integer originalTransactionId) {
        this.originalTransactionId = originalTransactionId;
    }
    
    public LocalDateTime getStartedAt() {
        return startedAt;
    }
    
    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }
    
    public LocalDateTime getCompletedAt() {
        return completedAt;
    }
    
    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }
    
    public BigDecimal getSubtotal() {
        return subtotal;
    }
    
    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }
    
    public BigDecimal getTaxAmount() {
        return taxAmount;
    }
    
    public void setTaxAmount(BigDecimal taxAmount) {
        this.taxAmount = taxAmount;
    }
    
    public BigDecimal getTotalAmount() {
        return totalAmount;
    }
    
    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }
    
    public String getNotes() {
        return notes;
    }
    
    public void setNotes(String notes) {
        this.notes = notes;
    }
    
    public List<TransactionLine> getLines() {
        return lines;
    }
    
    public void setLines(List<TransactionLine> lines) {
        this.lines = lines;
    }
    
    public boolean isSale() {
        return "SALE".equals(transactionType);
    }
    
    public boolean isRental() {
        return "RENTAL".equals(transactionType);
    }
    
    public boolean isReturn() {
        return "RETURN".equals(transactionType);
    }
    
    public boolean isCompleted() {
        return "COMPLETED".equals(status);
    }
    
    @Override
    public String toString() {
        return "Transaction{" +
                "transactionId=" + transactionId +
                ", transactionType='" + transactionType + '\'' +
                ", status='" + status + '\'' +
                ", totalAmount=" + totalAmount +
                ", startedAt=" + startedAt +
                '}';
    }
}
