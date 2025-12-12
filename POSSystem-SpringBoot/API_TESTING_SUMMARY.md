# API Testing - Quick Summary

## Files Created

### 1. **API_TESTING_GUIDE.md**
Comprehensive API documentation with:
- 22+ API endpoints with descriptions
- cURL examples for all endpoints
- Request/response JSON samples
- Complete transaction workflow walkthrough
- Error response examples
- Testing tips and best practices

**Location:** `POSSystem-SpringBoot/API_TESTING_GUIDE.md`

---

## 2. **POS_System_Postman_Collection.json**
Ready-to-import Postman collection featuring:
- 20+ organized API requests
- Pre-configured environment variables
- Auto-capture of response values (employeeId, transactionId, itemId)
- 4 main folders: Authentication, Employee Management, Item Management, Transaction Management
- Test scripts for automatic variable extraction

**How to Import:**
1. Open Postman
2. Click **Import** → **Upload Files**
3. Select `POS_System_Postman_Collection.json`
4. Collection will appear in left sidebar
5. Set `base_url` variable to `http://localhost:8080/api`

---

## 3. **test_api.sh** (Linux/Mac)
Bash script that automatically tests the complete API workflow:
- Logs in and extracts employee ID
- Retrieves items
- Creates a transaction
- Adds items to transaction
- Completes the transaction
- Color-coded output for easy reading

**How to Run:**
```bash
chmod +x test_api.sh
./test_api.sh
```

---

## 4. **Test-API.ps1** (Windows PowerShell)
PowerShell script with the same functionality as the bash version:
- Full workflow testing
- Color-coded console output
- JSON formatting
- Windows-native script

**How to Run:**
```powershell
# Open PowerShell as Administrator
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\Test-API.ps1
```

---

## Quick Testing Checklist

### Prerequisites
- ✓ Spring Boot application running on `http://localhost:8080/api`
- ✓ Database (POSSystem) has test data
- ✓ Employee with username `cashier1` exists

### Test Order

**Option 1: Use Postman (Recommended)**
1. Import collection
2. Click "Login" → Send
3. Click "Get All Sale Items" → Send
4. Click "Start Sale Transaction" → Send
5. Click "Add Item to Transaction" → Send
6. Click "Get Transaction Details" → Send
7. Click "Complete Transaction" → Send

**Option 2: Use cURL (Terminal)**
Follow examples in `API_TESTING_GUIDE.md`

**Option 3: Use Automated Script**
- **Linux/Mac:** `./test_api.sh`
- **Windows:** `.\Test-API.ps1`

---

## Sample API Calls

### Login
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "cashier1", "password": "password123"}'
```

### Get All Items
```bash
curl -X GET http://localhost:8080/api/items/sale
```

### Create Transaction
```bash
curl -X POST http://localhost:8080/api/transactions/sale/start \
  -H "Content-Type: application/json" \
  -d '{"employeeId": 1, "customerId": 5}'
```

### Add Item to Transaction
```bash
curl -X POST http://localhost:8080/api/transactions/1001/items \
  -H "Content-Type: application/json" \
  -d '{"itemId": 101, "itemType": "SALE", "quantity": 2}'
```

### Complete Transaction
```bash
curl -X POST http://localhost:8080/api/transactions/1001/complete
```

---

## Expected Results

✓ Login successful → Returns employee details
✓ Items retrieved → Returns list of sale/rental items
✓ Transaction created → Returns transaction ID and status PENDING
✓ Item added → Updates transaction with line items and total amount
✓ Transaction completed → Updates status to COMPLETED with timestamps

---

## Troubleshooting

### Error: Connection refused
- Ensure Spring Boot application is running
- Check if port 8080 is accessible
- Run: `mvn spring-boot:run` in POSSystem-SpringBoot folder

### Error: Database not found
- Verify SQL Server is running
- Check connection string in `application.properties`
- Enable TCP/IP in SQL Server Configuration Manager

### Error: Invalid credentials
- Verify employee exists in database
- Check username/password are correct
- Default test user: `cashier1` / `password123`

### Error: Item not found
- Ensure items exist in database
- Check itemId and itemType match database
- Valid types: "SALE" or "RENTAL"

---

## Next Steps

1. **Test all endpoints** using provided resources
2. **Verify inventory** decreases after completing transactions
3. **Check database** for created transaction records
4. **Validate calculations** (subtotal + 8% tax = total)
5. **Test edge cases** (invalid items, negative quantities, etc.)

---

## API Endpoint Summary

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | /auth/login | User authentication |
| GET | /employees | List all employees |
| POST | /employees | Create employee |
| GET | /items/sale | Get sale items |
| GET | /items/rental | Get rental items |
| POST | /transactions/sale/start | Start sale transaction |
| POST | /transactions/rental/start | Start rental transaction |
| POST | /transactions/{id}/items | Add item to transaction |
| POST | /transactions/{id}/complete | Finalize transaction |
| GET | /transactions/rentals/overdue | Get overdue rentals |

---

## Support

For detailed endpoint documentation, see `API_TESTING_GUIDE.md`

