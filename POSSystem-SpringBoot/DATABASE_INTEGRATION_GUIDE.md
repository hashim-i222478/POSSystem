# Spring Boot POS - Database Integration Guide

## Schema Mapping: Database → JPA

This guide documents how the Spring Boot application maps to your existing POSSystem database schema.

---

## Entity-to-Table Mapping

### 1. **Role**
```
Database Table: roles
┌─────────┬─────────┬──────────────┐
│ role_id │ name    │ created_at   │
├─────────┼─────────┼──────────────┤
│ 1       │ ADMIN   │ 2025-01-01   │
│ 2       │ CASHIER │ 2025-01-01   │
└─────────┴─────────┴──────────────┘

JPA Entity: @Entity @Table(name = "roles")
Class: Role.java
Fields Mapped:
  - @Id @GeneratedValue roleId → role_id
  - @Column name → name
  - @Column createdAt → created_at
```

### 2. **Employee**
```
Database Table: employees
┌─────────────┬──────────┬─────────┬──────────────┬───────────┬───────────┬──────────┐
│employee_id  │username  │role_id  │first_name    │last_name  │password.. │is_active │
├─────────────┼──────────┼─────────┼──────────────┼───────────┼───────────┼──────────┤
│ 1           │admin     │ 1       │John          │Smith      │LEGACY_... │ 1        │
│ 2           │cashier1  │ 2       │Jane          │Doe        │LEGACY_... │ 1        │
└─────────────┴──────────┴─────────┴──────────────┴───────────┴───────────┴──────────┘

JPA Entity: @Entity @Table(name = "employees")
Class: Employee.java
Relationships:
  - @ManyToOne → Role (via role_id)
  
Fields Mapped:
  - @Id @GeneratedValue employeeId → employee_id
  - @Column username → username (unique, indexed)
  - @JoinColumn role_id → role (FK to roles)
  - @Column firstName → first_name
  - @Column lastName → last_name
  - @Column passwordHash → password_hash (LEGACY_ prefix support)
  - @Column isActive → is_active (Boolean)
  - @Column createdAt → created_at (generated)
```

### 3. **Customer**
```
Database Table: customers
┌──────────────┬───────┬──────────────┬───────────────┬───────────┬──────────┐
│customer_id   │phone  │first_name    │last_name      │created_at │is_active │
├──────────────┼───────┼──────────────┼───────────────┼───────────┼──────────┤
│ 1            │555... │Mary          │Johnson        │ 2025-01-01│ 1        │
│ 2            │555... │Robert        │Williams       │ 2025-01-02│ 1        │
└──────────────┴───────┴──────────────┴───────────────┴───────────┴──────────┘

JPA Entity: @Entity @Table(name = "customers")
Class: Customer.java
Fields Mapped:
  - @Id @GeneratedValue customerId → customer_id
  - @Column phone → phone (unique, indexed)
  - @Column firstName → first_name
  - @Column lastName → last_name
  - @Column createdAt → created_at
  - @Column isActive → is_active
```

### 4. **ItemId (Composite Key)**
```
JPA Embeddable: @Embeddable
Class: ItemId.java

This MUST match the database composite key:
  PRIMARY KEY (item_id, item_type)

Components:
  - @Column itemId → item_id (int)
  - @Column itemType → item_type (varchar 20: 'SALE' or 'RENTAL')
  
hashCode() & equals() implemented for proper collection behavior
```

### 5. **Item**
```
Database Table: items
┌─────────┬──────────┬──────────┬────────────┬──────────────┬───────────┬──────────┐
│item_id  │item_type │name      │unit_price  │quantity_on.. │is_active  │created_at│
├─────────┼──────────┼──────────┼────────────┼──────────────┼───────────┼──────────┤
│ 1000    │ SALE     │Widget A  │ 29.99      │ 50           │ 1         │ 2025-01-01
│ 1000    │ RENTAL   │Widget A  │ 9.99       │ 5            │ 1         │ 2025-01-01
│ 1001    │ SALE     │Widget B  │ 49.99      │ 30           │ 1         │ 2025-01-01
└─────────┴──────────┴──────────┴────────────┴──────────────┴───────────┴──────────┘

JPA Entity: @Entity @Table(name = "items")
Class: Item.java
Composite Key:
  - @EmbeddedId id → ItemId (item_id + item_type)
  
Fields Mapped:
  - @Embedded id → ItemId composite key
  - @Column name → name
  - @Column unitPrice → unit_price (DECIMAL 10,2)
  - @Column quantityOnHand → quantity_on_hand
  - @Column isActive → is_active
  - @Column createdAt → created_at
  - @Column updatedAt → updated_at

Convenience Methods:
  - getItemId() → id.getItemId()
  - getItemType() → id.getItemType()
  - isSaleItem() → true if itemType == 'SALE'
  - isRentalItem() → true if itemType == 'RENTAL'

NOTE: Allows item_id 1000 to exist as BOTH SALE and RENTAL types!
```

### 6. **Coupon**
```
Database Table: coupons
┌───────────┬──────┬────────────┬────────┬────────────┬───────────┬──────────┐
│coupon_id  │code  │discount... │valid.. │usage_limit │times_used │is_active │
├───────────┼──────┼────────────┼────────┼────────────┼───────────┼──────────┤
│ 1         │SAVE10│ 10.00      │ NULL   │ NULL       │ 0         │ 1        │
│ 2         │SAVE20│ 20.00      │ ...    │ 100        │ 45        │ 1        │
└───────────┴──────┴────────────┴────────┴────────────┴───────────┴──────────┘

JPA Entity: @Entity @Table(name = "coupons")
Class: Coupon.java
Fields Mapped:
  - @Id @GeneratedValue couponId → coupon_id
  - @Column code → code (unique, varchar 50)
  - @Column discountRate → discount_rate (DECIMAL 5,2: e.g., 10.00)
  - @Column validFrom → valid_from (DATE)
  - @Column validTo → valid_to (DATE)
  - @Column usageLimit → usage_limit (int)
  - @Column timesUsed → times_used
  - @Column isActive → is_active
  - @Column createdAt → created_at

Method: isValid()
  Returns: true if coupon is active, within date range, and under usage limit
```

### 7. **Transaction**
```
Database Table: transactions
┌─────────────┬──────────────┬────────┬──────────┬──────────┬───────────┬...┐
│transaction  │transaction.. │status  │customer  │employee  │coupon_id  │   │
│_id          │_type         │        │_id       │_id       │           │   │
├─────────────┼──────────────┼────────┼──────────┼──────────┼───────────┼...┤
│ 1001        │ SALE         │PENDING │ 1        │ 1        │ NULL      │   │
│ 1002        │ RENTAL       │COMPLETE│ 2        │ 2        │ 1         │   │
│ 1003        │ RETURN       │PENDING │ 1        │ 1        │ NULL      │   │
└─────────────┴──────────────┴────────┴──────────┴──────────┴───────────┴...┘

JPA Entity: @Entity @Table(name = "transactions")
Class: Transaction.java
Relationships:
  - @ManyToOne Customer → customer_id (nullable)
  - @ManyToOne Employee → employee_id (required)
  - @ManyToOne Coupon → coupon_id (nullable)
  - @OneToMany TransactionLine → transaction_lines (cascade all)

Fields Mapped:
  - @Id @GeneratedValue transactionId → transaction_id
  - @Column transactionType → transaction_type (varchar 20: 'SALE','RENTAL','RETURN')
  - @Column status → status (varchar 20: 'PENDING','COMPLETED','CANCELLED')
  - @Column subtotal → subtotal (DECIMAL 10,2)
  - @Column taxAmount → tax_amount (DECIMAL 10,2)
  - @Column totalAmount → total_amount (DECIMAL 10,2)
  - @Column startedAt → started_at (DATETIME2)
  - @Column completedAt → completed_at (DATETIME2, nullable)
  - @Column originalTransactionId → original_transaction_id (for RETURN type)
  - @Column notes → notes (varchar 500)

Lazy Loading:
  - @OneToMany(fetch = FetchType.LAZY) lines
  - Loaded on-demand to avoid N+1 queries

Convenience Methods:
  - isSale(), isRental(), isReturn()
  - isCompleted()
```

### 8. **TransactionLine**
```
Database Table: transaction_lines
┌──────────────────┬─────────────┬─────────┬──────────┬──────────┬───────────┬...┐
│transaction_line  │transaction  │item_id  │item_type │quantity  │unit_price │   │
│_id               │_id          │         │          │          │           │   │
├──────────────────┼─────────────┼─────────┼──────────┼──────────┼───────────┼...┤
│ 5001             │ 1001        │ 1000    │ SALE     │ 2        │ 29.99     │   │
│ 5002             │ 1001        │ 1001    │ SALE     │ 1        │ 49.99     │   │
│ 5003             │ 1002        │ 1000    │ RENTAL   │ 1        │ 9.99      │   │
└──────────────────┴─────────────┴─────────┴──────────┴──────────┴───────────┴...┘

JPA Entity: @Entity @Table(name = "transaction_lines")
Class: TransactionLine.java
Composite Foreign Key:
  - @Column item_id → item_id
  - @Column item_type → item_type
  - Together: FK to items(item_id, item_type)

Relationships:
  - @ManyToOne Transaction → transaction_id

Fields Mapped:
  - @Id @GeneratedValue transactionLineId → transaction_line_id
  - @ManyToOne transaction → transaction_id
  - @Column itemId → item_id (int)
  - @Column itemType → item_type (varchar 20)
  - @Column quantity → quantity (int)
  - @Column unitPrice → unit_price (DECIMAL 10,2)
  - @Column lineTotal → line_total (DECIMAL 10,2)
  - @Column dueDate → due_date (DATE, for RENTAL)
  - @Column returned → returned (BIT, for RENTAL)
  - @Column returnDate → return_date (DATE, for RENTAL)
  - @Column originalLineId → original_line_id (for RETURN type)

Convenience Method:
  - getItemIdKey() → returns ItemId composite key for lookups
```

---

## Query Examples

### Custom Repositories in Action

```java
// Find item using composite key
Item item = itemRepository.findByItemIdAndType(1000, "SALE");

// Get all SALE items (separate from RENTAL)
List<Item> saleItems = itemRepository.findAllSaleItems();

// Get low stock items
List<Item> lowStock = itemRepository.findLowStockItems();

// Find overdue rentals
List<Transaction> overdue = transactionRepository.findOverdueRentals();

// Find employee by username (legacy login)
Employee emp = employeeRepository.findByUsername("john_admin");

// Find customer by phone (for lookup)
Customer cust = customerRepository.findByPhone("555-1234");

// Find coupon by code (for redemption)
Coupon coupon = couponRepository.findByCode("SAVE10");
```

---

## Transaction Processing Flow

### Step-by-Step: Complete Sale

1. **Start Transaction**
   ```
   POST /api/transactions/sale/start
   → Create Transaction (status='PENDING')
   → Save to DB
   ```

2. **Add Line Items**
   ```
   POST /api/transactions/{id}/items
   → Verify item exists (composite key lookup)
   → Verify stock available
   → Create TransactionLine
   → Save to DB
   → Recalculate totals
   ```

3. **Apply Coupon (Optional)**
   ```
   POST /api/transactions/{id}/coupon
   → Find coupon by code
   → Validate: active, within date range, usage < limit
   → Attach coupon to transaction
   → Recalculate totals with discount
   ```

4. **Complete Transaction**
   ```
   POST /api/transactions/{id}/complete
   → Verify all items still in stock
   → Update Item.quantity_on_hand for each line
   → Increment Coupon.times_used if applied
   → Calculate: subtotal → apply discount → add tax → total
   → Set Transaction.status='COMPLETED'
   → Set Transaction.completed_at=NOW()
   → COMMIT (all-or-nothing)
   ```

---

## Critical Composite Key Implementation

### Problem in Legacy System
```
itemDatabase.txt has item 1000: Widget A (SALE)
rentalDatabase.txt has item 1000: Widget A (RENTAL)

These are TWO DIFFERENT items!
```

### Solution: Composite Key
```sql
PRIMARY KEY (item_id, item_type)

Result:
├─ Item (1000, SALE)   → unit_price: 29.99  → qty: 50
└─ Item (1000, RENTAL) → unit_price: 9.99   → qty: 5
```

### JPA Implementation
```java
@EmbeddedId
private ItemId id;  // Contains both item_id and item_type

@Embeddable
public class ItemId {
    @Column(name = "item_id")
    private Integer itemId;
    
    @Column(name = "item_type")
    private String itemType;
    
    // hashCode() & equals() for collections
}
```

### Queries
```java
// Find only SALE version
Item saleItem = itemRepository.findByItemIdAndType(1000, "SALE");
// Returns: Widget A ($29.99, qty 50)

// Find only RENTAL version
Item rentalItem = itemRepository.findByItemIdAndType(1000, "RENTAL");
// Returns: Widget A ($9.99, qty 5)
```

---

## Data Consistency Guarantees

### Database Constraints
```sql
PRIMARY KEY (item_id, item_type)
-- Prevents duplicate (item_id, item_type) pairs

FOREIGN KEY (item_id, item_type) REFERENCES items
-- Ensures transaction_lines reference valid items

CONSTRAINT CHECK (transaction_type IN ('SALE','RENTAL','RETURN'))
-- Enforces valid transaction types

CONSTRAINT CHECK (status IN ('PENDING','COMPLETED','CANCELLED'))
-- Enforces valid statuses
```

### JPA Transaction Safety
```java
@Transactional  // On all service methods
public TransactionDTO completeTransaction(Integer transactionId) {
    // All operations succeed or all rollback
    
    // 1. Update inventory
    item.setQuantityOnHand(newQty);
    itemRepository.save(item);
    
    // 2. Update coupon
    coupon.setTimesUsed(coupon.getTimesUsed() + 1);
    couponRepository.save(coupon);
    
    // 3. Update transaction
    transaction.setStatus("COMPLETED");
    transactionRepository.save(transaction);
    
    // If ANY step fails → ROLLBACK everything
}
```

---

## Decimal Precision

### Money Fields
```java
@Column(name = "unit_price", precision = 10, scale = 2)
private BigDecimal unitPrice;

// precision = 10: Total digits (9 before decimal, 1 after)
// scale = 2: Digits after decimal point
// Range: 0.00 to 99999999.99

// In database: DECIMAL(10,2)
// In Java: BigDecimal (never float!)
```

### Example
```
Item: Widget A
unitPrice = BigDecimal("29.99")

Transaction: 2 units
lineTotal = unitPrice × quantity = 29.99 × 2 = 59.98

Subtotal: 59.98
Tax (8%): 4.80 (using ROUND_HALF_UP)
Total: 64.78
```

---

## Password Validation

### Legacy Format
```
Database: password_hash = "LEGACY_mypassword"
User enters: mypassword
Validation: LEGACY_ + input == stored value
```

### New Format
```
Database: password_hash = "<SHA-256 hash>"
User enters: mypassword
Validation: SHA-256(input) == stored value
```

### Code
```java
public static boolean validatePassword(String rawPassword, String hash) {
    if (isLegacyPassword(hash)) {
        return validateLegacyPassword(rawPassword, hash);
    }
    return hashPassword(rawPassword).equals(hash);
}
```

---

## Performance Considerations

### Indexes
```sql
-- Create these for optimal performance:
CREATE INDEX idx_employees_username ON employees(username);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_items_type ON items(item_type);
CREATE INDEX idx_items_active ON items(is_active);
CREATE INDEX idx_transactions_status ON transactions(status);
CREATE INDEX idx_transactions_employee ON transactions(employee_id);
CREATE INDEX idx_transactions_customer ON transactions(customer_id);
CREATE INDEX idx_transaction_lines_transaction ON transaction_lines(transaction_id);
```

### Query Optimization
```java
// Use @Query with FETCH to avoid N+1
@Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.lines WHERE t.id = ?1")
Optional<Transaction> findByIdWithLines(Integer id);

// Use batch sizes
spring.jpa.properties.hibernate.jdbc.batch_size=20
```

---

## Deployment Checklist

- ✅ Database exists (POSSystem)
- ✅ All tables created via migration script
- ✅ Composite primary key on items confirmed
- ✅ All foreign keys created
- ✅ Indexes created for performance
- ✅ application.properties configured
- ✅ SQL Server credentials set
- ✅ Hibernate DDL set to 'none'
- ✅ Java 17+ installed
- ✅ Maven dependencies available

---

## Troubleshooting

### Issue: "Composite foreign key violated"
```
Check: Transaction_lines references items(item_id, item_type)
Fix: Ensure item_type column is included in all FK references
```

### Issue: "Item not found" on valid item ID
```
Check: Both item_id AND item_type must match
Problem: Querying with only item_id
Fix: Use findByItemIdAndType(itemId, itemType)
```

### Issue: Lazy loading exception
```
Check: Session closed when accessing transaction.getLines()
Fix: Use LEFT JOIN FETCH in queries or access before transaction ends
```

---

## Integration with Existing Database

This Spring Boot application:
- ✅ Maps to existing POSSystem schema exactly
- ✅ Does NOT create or modify tables
- ✅ Does NOT drop existing data
- ✅ Respects all existing constraints
- ✅ Supports all legacy data formats
- ✅ Works alongside legacy Swing application
- ✅ Can run parallel to old system for testing

**Result: Zero data loss, smooth migration path**
