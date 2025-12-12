package com.possystem.entity;

import jakarta.persistence.*;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "coupons")
public class Coupon implements Serializable {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "coupon_id")
    private Integer couponId;
    
    @Column(name = "code", length = 50, unique = true, nullable = false)
    private String code;
    
    @Column(name = "discount_rate", nullable = false, precision = 5, scale = 2)
    private BigDecimal discountRate; // e.g., 10.00 for 10%
    
    @Column(name = "valid_from")
    private LocalDate validFrom;
    
    @Column(name = "valid_to")
    private LocalDate validTo;
    
    @Column(name = "usage_limit")
    private Integer usageLimit;
    
    @Column(name = "times_used", nullable = false)
    private Integer timesUsed = 0;
    
    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;
    
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    public Coupon() {}
    
    public Coupon(String code, BigDecimal discountRate) {
        this.code = code;
        this.discountRate = discountRate;
        this.createdAt = LocalDateTime.now();
        this.isActive = true;
        this.timesUsed = 0;
    }
    
    // Getters and Setters
    public Integer getCouponId() {
        return couponId;
    }
    
    public void setCouponId(Integer couponId) {
        this.couponId = couponId;
    }
    
    public String getCode() {
        return code;
    }
    
    public void setCode(String code) {
        this.code = code;
    }
    
    public BigDecimal getDiscountRate() {
        return discountRate;
    }
    
    public void setDiscountRate(BigDecimal discountRate) {
        this.discountRate = discountRate;
    }
    
    public LocalDate getValidFrom() {
        return validFrom;
    }
    
    public void setValidFrom(LocalDate validFrom) {
        this.validFrom = validFrom;
    }
    
    public LocalDate getValidTo() {
        return validTo;
    }
    
    public void setValidTo(LocalDate validTo) {
        this.validTo = validTo;
    }
    
    public Integer getUsageLimit() {
        return usageLimit;
    }
    
    public void setUsageLimit(Integer usageLimit) {
        this.usageLimit = usageLimit;
    }
    
    public Integer getTimesUsed() {
        return timesUsed;
    }
    
    public void setTimesUsed(Integer timesUsed) {
        this.timesUsed = timesUsed;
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
    
    public boolean isValid() {
        LocalDate today = LocalDate.now();
        boolean dateValid = true;
        
        if (validFrom != null && today.isBefore(validFrom)) {
            dateValid = false;
        }
        if (validTo != null && today.isAfter(validTo)) {
            dateValid = false;
        }
        
        boolean usageValid = true;
        if (usageLimit != null && timesUsed >= usageLimit) {
            usageValid = false;
        }
        
        return isActive && dateValid && usageValid;
    }
    
    @Override
    public String toString() {
        return "Coupon{" +
                "couponId=" + couponId +
                ", code='" + code + '\'' +
                ", discountRate=" + discountRate +
                ", timesUsed=" + timesUsed +
                ", isActive=" + isActive +
                '}';
    }
}
