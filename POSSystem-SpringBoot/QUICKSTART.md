# POSSystem Spring Boot - Quick Start Guide

## 🚀 Get Up and Running in 5 Minutes

### Step 1: Configure Database Connection
**File:** `src/main/resources/application.properties`

Update these lines with your SQL Server connection details:
```properties
spring.datasource.url=jdbc:sqlserver://YOUR_SERVER:1433;databaseName=POSSystem;encrypt=true;trustServerCertificate=true;
spring.datasource.username=sa
spring.datasource.password=YourPassword123
```

### Step 2: Build the Project
```bash
cd POSSystem-SpringBoot
mvn clean package
```

### Step 3: Run the Application
```bash
mvn spring-boot:run
```

Or run the JAR directly:
```bash
java -jar target/possystem-1.0.0.jar
```

### Step 4: Verify It's Running
```bash
curl http://localhost:8080/api/employees
```

You should see a JSON response with employees from your database.

---

## 📝 Example: Processing a Sale

### 1. Employee Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_admin",
    "password": "password123"
  }'
```

Response:
```json
{
  "success": true,
  "message": "Login successful",
  "employee": {
    "employeeId": 1,
    "username": "john_admin",
    "roleName": "ADMIN"
  }
}
```

### 2. Start a New Sale (cashierId=1)
```bash
curl -X POST http://localhost:8080/api/transactions/sale/start \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": 1,
    "customerId": null
  }'
```

Response:
```json
{
  "transactionId": 1001,
  "transactionType": "SALE",
  "status": "PENDING",
  "employeeId": 1,
  "startedAt": "2025-01-15T14:30:00",
  "subtotal": 0.00,
  "taxAmount": 0.00,
  "totalAmount": 0.00,
  "lines": []
}
```

**Save `transactionId = 1001` for next steps**

### 3. Add Items to Cart
```bash
# Add item 1000 (SALE type) - quantity 2
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 1000,
    "itemType": "SALE",
    "quantity": 2
  }'
```

Response will show updated totals:
```json
{
  "transactionId": 1001,
  "lines": [
    {
      "itemId": 1000,
      "itemType": "SALE",
      "quantity": 2,
      "unitPrice": 29.99,
      "lineTotal": 59.98
    }
  ],
  "subtotal": 59.98,
  "taxAmount": 4.80,
  "totalAmount": 64.78
}
```

### 4. Apply a Coupon (Optional)
```bash
curl -X POST http://localhost:8080/api/transactions/1001/coupon \
  -H "Content-Type: application/json" \
  -d '{
    "couponCode": "SAVE10"
  }'
```

New totals with 10% discount applied.

### 5. Complete the Transaction
```bash
curl -X POST http://localhost:8080/api/transactions/1001/complete
```

Response:
```json
{
  "transactionId": 1001,
  "status": "COMPLETED",
  "completedAt": "2025-01-15T14:35:00",
  "totalAmount": 64.78
}
```

✅ Sale processed! Inventory automatically updated.

---

## 📚 API Reference

### Authentication
```
POST   /api/auth/login
```

### Employees (Admin only)
```
GET    /api/employees
GET    /api/employees/{id}
POST   /api/employees
PUT    /api/employees/{id}
DELETE /api/employees/{id}
```

### Items
```
GET    /api/items/sale
GET    /api/items/rental
GET    /api/items/{itemId}/{itemType}
GET    /api/items/stock/low
POST   /api/items
PUT    /api/items/{itemId}/{itemType}
POST   /api/items/{itemId}/{itemType}/adjust
```

### Transactions
```
POST   /api/transactions/sale/start
POST   /api/transactions/rental/start
POST   /api/transactions/return/start
GET    /api/transactions/{id}
POST   /api/transactions/{id}/items
DELETE /api/transactions/{id}/items/{lineId}
POST   /api/transactions/{id}/coupon
POST   /api/transactions/{id}/complete
GET    /api/transactions/rentals/overdue
```

---

## 🔍 Troubleshooting

### Issue: Database connection refused
```
Check:
1. SQL Server is running
2. Correct server address in application.properties
3. Network connectivity
4. Firewall rules
```

### Issue: Port 8080 already in use
```
Change in application.properties:
server.port=8081
```

### Issue: Table not found error
```
Ensure migration script has been run:
- Schema created in POSSystem database
- All tables exist (roles, employees, items, etc.)
```

### Issue: Authentication failed
```
Check:
1. Employee exists in database
2. Password format (LEGACY_ prefix for old passwords)
3. Employee account is_active = 1 (true)
```

---

## 📊 What's Happening Behind the Scenes

When you complete a transaction:

1. ✅ **Tax Calculated** - Subtotal × 8%
2. ✅ **Discount Applied** - If coupon exists: Subtotal × (1 - discount_rate%)
3. ✅ **Total Computed** - (Subtotal - Discount) + Tax
4. ✅ **Inventory Updated** - Each item quantity reduced
5. ✅ **Coupon Usage Incremented** - If coupon applied, times_used++
6. ✅ **Transaction Marked Complete** - Status = 'COMPLETED'

**All changes are atomic - either all succeed or all rollback!**

---

## 🎯 Next Steps

1. **Try the Login Flow** - Test with sample employee data
2. **Process Test Sales** - Walk through a complete transaction
3. **Check Database** - Verify data was persisted
4. **Explore API Docs** - Review all endpoints in README.md
5. **Add Authentication** - Consider JWT tokens (next enhancement)

---

## 📞 Support

For detailed documentation, see:
- `README.md` - Full API documentation
- `IMPLEMENTATION_SUMMARY.md` - Architecture overview
- Source code - Well-commented classes

**Database schema and migrations** are in the parent directory under `/Database` folder.
