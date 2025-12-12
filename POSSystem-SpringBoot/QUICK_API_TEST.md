# Quick API Tests to Verify System is Working

## Prerequisites
- Spring Boot application running on `http://localhost:8080/api`
- Database credentials configured (or use mock data if DB not connected)

---

## 1. Test Login (Authentication)

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "cashier1",
    "password": "password123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "employeeId": 1,
  "username": "cashier1",
  "firstName": "John",
  "lastName": "Doe",
  "roleName": "Cashier",
  "message": "Login successful"
}
```

---

## 2. Get All Employees

```bash
curl -X GET http://localhost:8080/api/employees
```

**Expected Response:** Array of employee objects

---

## 3. Get All Sale Items

```bash
curl -X GET http://localhost:8080/api/items/sale
```

**Expected Response:** Array of sale items

---

## 4. Create a New Sale Transaction

```bash
curl -X POST http://localhost:8080/api/transactions/sale/start \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": 1,
    "customerId": 5
  }'
```

**Expected Response:**
```json
{
  "transactionId": 1001,
  "transactionType": "SALE",
  "status": "PENDING",
  "customerId": 5,
  "employeeId": 1,
  "lines": [],
  "subtotal": 0.00,
  "taxAmount": 0.00,
  "totalAmount": 0.00
}
```

---

## 5. Add Item to Transaction

```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 101,
    "itemType": "SALE",
    "quantity": 2
  }'
```

**Expected Response:** Updated transaction with line items

---

## 6. Complete Transaction

```bash
curl -X POST http://localhost:8080/api/transactions/1001/complete
```

**Expected Response:** Transaction with status = "COMPLETED"

---

## Testing with PowerShell (Windows)

Use `Invoke-WebRequest` instead:

```powershell
$body = @{
    username = "cashier1"
    password = "password123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:8080/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $body
```

---

## Success Indicators

✅ **System is working if:**
- Login returns success = true with employee data
- All endpoints return HTTP 200 or 201
- Transactions can be created and items added
- Transaction totals are calculated correctly (subtotal + 8% tax)

❌ **Check if there are issues:**
- HTTP 401/403 → Authentication failed (wrong credentials)
- HTTP 404 → Resource not found (wrong IDs)
- HTTP 500 → Server error (check Spring Boot logs)
- Connection refused → App not running on port 8080

---

## Next Steps

Once these tests pass, you can:
1. Use the full API_TESTING_GUIDE.md for comprehensive endpoint documentation
2. Import POS_System_Postman_Collection.json into Postman for visual testing
3. Run automated test scripts (test_api.sh or Test-API.ps1)
