# POS System API Testing Guide

## Base URL
```
http://localhost:8080/api
```

## Authentication

### 1. Login - Get Access Token
**POST** `/auth/login`

**Request Body:**
```json
{
  "username": "cashier1",
  "password": "password123"
}
```

**cURL:**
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
  "employee": {
    "employeeId": 1,
    "username": "cashier1",
    "firstName": "John",
    "lastName": "Doe",
    "roleId": 2,
    "isActive": true,
    "createdAt": "2025-12-07T12:00:00"
  },
  "message": "Login successful"
}
```

---

## Employee Management

### 2. Get All Employees
**GET** `/employees`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/employees
```

---

### 3. Get Employee by ID
**GET** `/employees/{employeeId}`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/employees/1
```

---

### 4. Create New Employee
**POST** `/employees`

**Request Body:**
```json
{
  "username": "newcashier",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "secure123",
  "roleId": 2
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/employees \
  -H "Content-Type: application/json" \
  -d '{
    "username": "newcashier",
    "firstName": "Jane",
    "lastName": "Smith",
    "password": "secure123",
    "roleId": 2
  }'
```

---

### 5. Update Employee
**PUT** `/employees/{employeeId}`

**Request Body:**
```json
{
  "firstName": "Janet",
  "lastName": "Johnson",
  "roleId": 2
}
```

**cURL:**
```bash
curl -X PUT http://localhost:8080/api/employees/1 \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Janet",
    "lastName": "Johnson",
    "roleId": 2
  }'
```

---

### 6. Deactivate Employee
**DELETE** `/employees/{employeeId}`

**cURL:**
```bash
curl -X DELETE http://localhost:8080/api/employees/1
```

---

## Item Management

### 7. Get All Sale Items
**GET** `/items/sale`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/items/sale
```

**Expected Response:**
```json
[
  {
    "itemId": 101,
    "itemType": "SALE",
    "name": "Laptop",
    "unitPrice": 50000.00,
    "quantityOnHand": 5,
    "isActive": true
  },
  {
    "itemId": 102,
    "itemType": "SALE",
    "name": "Mouse",
    "unitPrice": 500.00,
    "quantityOnHand": 50,
    "isActive": true
  }
]
```

---

### 8. Get All Rental Items
**GET** `/items/rental`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/items/rental
```

---

### 9. Get Specific Item by Composite Key
**GET** `/items/{itemId}/{itemType}`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/items/101/SALE
```

---

### 10. Get Low Stock Items
**GET** `/items/stock/low`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/items/stock/low
```

---

### 11. Create New Item
**POST** `/items`

**Request Body:**
```json
{
  "itemId": 103,
  "itemType": "SALE",
  "name": "Keyboard",
  "unitPrice": 2000.00,
  "quantityOnHand": 20
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 103,
    "itemType": "SALE",
    "name": "Keyboard",
    "unitPrice": 2000.00,
    "quantityOnHand": 20
  }'
```

---

### 12. Update Item (Composite Key)
**PUT** `/items/{itemId}/{itemType}`

**Request Body:**
```json
{
  "name": "Gaming Keyboard",
  "unitPrice": 2500.00,
  "quantityOnHand": 25
}
```

**cURL:**
```bash
curl -X PUT http://localhost:8080/api/items/103/SALE \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Gaming Keyboard",
    "unitPrice": 2500.00,
    "quantityOnHand": 25
  }'
```

---

### 13. Adjust Item Quantity
**POST** `/items/{itemId}/{itemType}/adjust`

**Request Body:**
```json
{
  "delta": -5,
  "reason": "Stock correction"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/items/101/SALE/adjust \
  -H "Content-Type: application/json" \
  -d '{
    "delta": -5,
    "reason": "Stock correction"
  }'
```

---

## Transaction Management

### 14. Start New Sale Transaction
**POST** `/transactions/sale/start`

**Request Body:**
```json
{
  "employeeId": 1,
  "customerId": 5
}
```

**cURL:**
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
  "couponId": null,
  "lines": [],
  "subtotal": 0.00,
  "taxAmount": 0.00,
  "totalAmount": 0.00,
  "startedAt": "2025-12-07T14:30:00",
  "completedAt": null
}
```

---

### 15. Start New Rental Transaction
**POST** `/transactions/rental/start`

**Request Body:**
```json
{
  "employeeId": 1,
  "customerId": 5
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/transactions/rental/start \
  -H "Content-Type: application/json" \
  -d '{
    "employeeId": 1,
    "customerId": 5
  }'
```

---

### 16. Get Transaction Details
**GET** `/transactions/{transactionId}`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/transactions/1001
```

---

### 17. Add Item to Transaction
**POST** `/transactions/{transactionId}/items`

**Request Body:**
```json
{
  "itemId": 101,
  "itemType": "SALE",
  "quantity": 2
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 101,
    "itemType": "SALE",
    "quantity": 2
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
  "lines": [
    {
      "transactionLineId": 5001,
      "itemId": 101,
      "itemType": "SALE",
      "quantity": 2,
      "unitPrice": 50000.00,
      "lineTotal": 100000.00,
      "dueDate": null,
      "returned": false,
      "returnDate": null
    }
  ],
  "subtotal": 100000.00,
  "taxAmount": 8000.00,
  "totalAmount": 108000.00,
  "startedAt": "2025-12-07T14:30:00",
  "completedAt": null
}
```

---

### 18. Add Multiple Items to Transaction
Execute request #17 multiple times with different items:

**Request 1: Add Laptop (2 units)**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 101,
    "itemType": "SALE",
    "quantity": 2
  }'
```

**Request 2: Add Mouse (10 units)**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{
    "itemId": 102,
    "itemType": "SALE",
    "quantity": 10
  }'
```

---

### 19. Remove Item from Transaction
**DELETE** `/transactions/{transactionId}/items/{lineId}`

**cURL:**
```bash
curl -X DELETE http://localhost:8080/api/transactions/1001/items/5001
```

---

### 20. Apply Coupon to Transaction
**POST** `/transactions/{transactionId}/coupon`

**Request Body:**
```json
{
  "couponCode": "DISCOUNT10"
}
```

**cURL:**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/coupon \
  -H "Content-Type: application/json" \
  -d '{
    "couponCode": "DISCOUNT10"
  }'
```

---

### 21. Complete Transaction (Finalize Sale)
**POST** `/transactions/{transactionId}/complete`

**cURL:**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/complete
```

**Expected Response:**
```json
{
  "transactionId": 1001,
  "transactionType": "SALE",
  "status": "COMPLETED",
  "customerId": 5,
  "employeeId": 1,
  "couponId": null,
  "lines": [
    {
      "transactionLineId": 5001,
      "itemId": 101,
      "itemType": "SALE",
      "quantity": 2,
      "unitPrice": 50000.00,
      "lineTotal": 100000.00,
      "dueDate": null,
      "returned": false,
      "returnDate": null
    },
    {
      "transactionLineId": 5002,
      "itemId": 102,
      "itemType": "SALE",
      "quantity": 10,
      "unitPrice": 500.00,
      "lineTotal": 5000.00,
      "dueDate": null,
      "returned": false,
      "returnDate": null
    }
  ],
  "subtotal": 105000.00,
  "taxAmount": 8400.00,
  "totalAmount": 113400.00,
  "startedAt": "2025-12-07T14:30:00",
  "completedAt": "2025-12-07T14:35:45"
}
```

---

### 22. Get Overdue Rentals
**GET** `/transactions/rentals/overdue`

**cURL:**
```bash
curl -X GET http://localhost:8080/api/transactions/rentals/overdue
```

---

## Complete Transaction Workflow Example

### Step-by-Step Full Transaction:

**1. Login**
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "cashier1", "password": "password123"}'
```
Save the `employeeId` from response (e.g., 1)

---

**2. Start Sale**
```bash
curl -X POST http://localhost:8080/api/transactions/sale/start \
  -H "Content-Type: application/json" \
  -d '{"employeeId": 1, "customerId": 5}'
```
Save the `transactionId` from response (e.g., 1001)

---

**3. Add Item 1 - Laptop**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{"itemId": 101, "itemType": "SALE", "quantity": 1}'
```

---

**4. Add Item 2 - Mouse**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{"itemId": 102, "itemType": "SALE", "quantity": 2}'
```

---

**5. View Current Transaction**
```bash
curl -X GET http://localhost:8080/api/transactions/1001
```

---

**6. Apply Discount Coupon (optional)**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/coupon \
  -H "Content-Type: application/json" \
  -d '{"couponCode": "DISCOUNT10"}'
```

---

**7. Complete Transaction**
```bash
curl -X POST http://localhost:8080/api/transactions/1001/complete
```

---

## Sample Data Setup

Before testing, ensure your database has:

**Employees:**
- ID: 1, Username: cashier1, Password: password123, Role: 2 (Cashier)

**Customers:**
- ID: 5, Phone: 03001234567, Name: Ahmed Khan

**Items (SALE type):**
- ID: 101, Type: SALE, Name: Laptop, Price: 50000, Quantity: 10
- ID: 102, Type: SALE, Name: Mouse, Price: 500, Quantity: 100

**Coupons:**
- Code: DISCOUNT10, Discount: 0.10 (10%), Valid from today for 30 days

---

## Error Responses

### 400 - Bad Request
```json
{
  "error": "Invalid item quantity",
  "message": "Quantity must be greater than 0"
}
```

### 404 - Not Found
```json
{
  "error": "Resource not found",
  "message": "Item with ID 999 not found"
}
```

### 500 - Server Error
```json
{
  "error": "Internal server error",
  "message": "Database connection failed"
}
```

---

## Testing Tips

1. **Use Postman**: Import the provided Postman collection for easier testing
2. **Save Variables**: Use Postman environment variables to save IDs for subsequent requests
3. **Test Transaction Flow**: Follow the complete workflow example above
4. **Monitor Inventory**: Verify item quantities decrease after completing transactions
5. **Check Calculations**: Verify subtotal + tax = total amount

