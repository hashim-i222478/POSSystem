package com.possystem.util;

import java.math.BigDecimal;

public class PriceCalculator {
    
    private static final BigDecimal TAX_RATE = new BigDecimal("0.08"); // 8% tax
    
    public static BigDecimal calculateTax(BigDecimal subtotal) {
        return subtotal.multiply(TAX_RATE).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
    
    public static BigDecimal calculateTotal(BigDecimal subtotal) {
        BigDecimal tax = calculateTax(subtotal);
        return subtotal.add(tax).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
    
    public static BigDecimal calculateDiscount(BigDecimal amount, BigDecimal discountRate) {
        return amount.multiply(discountRate).divide(new BigDecimal(100)).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
    
    public static BigDecimal applyDiscount(BigDecimal amount, BigDecimal discountRate) {
        BigDecimal discount = calculateDiscount(amount, discountRate);
        return amount.subtract(discount).setScale(2, BigDecimal.ROUND_HALF_UP);
    }
}
