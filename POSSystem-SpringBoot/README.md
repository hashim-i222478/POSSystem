# POSSystem Spring Boot Application

A modern web-based Point-of-Sale system built with Spring Boot, Spring Data JPA, and SQL Server. This application provides RESTful APIs for managing employees, inventory, customers, and transactions.

## Architecture

```
src/main/java/com/possystem/
├── entity/              # JPA entities (Role, Employee, Item, Transaction, etc.)
├── repository/          # Spring Data JPA repositories
├── service/             # Business logic layer
├── controller/          # REST API endpoints
├── dto/                 # Data Transfer Objects
├── exception/           # Custom exceptions
├── util/                # Utility classes (PasswordUtil, PriceCalculator)
├── config/              # Configuration and exception handling
└── PosSystemApplication.java  # Main Spring Boot entry point
```

## Features

### Authentication
- Employee login with username and password
- Support for legacy password format (LEGACY_ prefix)
- Role-based access control (Admin, Cashier)

### Employee Management
- Create, read, update, and deactivate employees
- Role assignment and management
- Employee lookup by username or ID

### Inventory Management
- Separate SALE and RENTAL item types (composite key support)
- Track item quantities
- Low stock alerts
- Bulk quantity adjustments

### Transaction Processing
- Support for SALE, RENTAL, and RETURN transaction types
- Dynamic line item management (add/remove items)
- Real-time total calculations with tax
- Coupon application and validation
- Automatic inventory updates on transaction completion

### Coupon Management
- Apply coupons by code
- Validate coupon availability and expiration
- Track coupon usage
- Support for usage limits

### Rental Management
- Create rental transactions with due dates
- Track rental item returns
- Identify overdue rentals
- Return processing

## Database Configuration

Update `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:sqlserver://localhost:1433;databaseName=POSSystem;encrypt=true;trustServerCertificate=true;
spring.datasource.username=sa
spring.datasource.password=YourPassword123
```

## Building and Running

### Prerequisites
- Java 17+
- Maven 3.6+
- SQL Server 2016+

### Build
```bash
mvn clean package
```

### Run
```bash
mvn spring-boot:run
```

The application will start on `http://localhost:8080/api`

### Using JAR
```bash
java -jar target/possystem-1.0.0.jar
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - Employee login

### Employee Management
- `GET /api/employees` - List all active employees
- `GET /api/employees/{id}` - Get employee details
- `POST /api/employees` - Create new employee
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Deactivate employee

### Item Management
- `GET /api/items/sale` - List all SALE items
- `GET /api/items/rental` - List all RENTAL items
- `GET /api/items/{itemId}/{itemType}` - Get specific item
- `GET /api/items/stock/low` - Get low stock items
- `POST /api/items` - Create new item
- `PUT /api/items/{itemId}/{itemType}` - Update item
- `POST /api/items/{itemId}/{itemType}/adjust` - Adjust quantity

### Transactions
- `POST /api/transactions/sale/start` - Start new SALE
- `POST /api/transactions/rental/start` - Start new RENTAL
- `POST /api/transactions/return/start` - Start new RETURN
- `GET /api/transactions/{id}` - Get transaction details
- `POST /api/transactions/{id}/items` - Add line item
- `DELETE /api/transactions/{id}/items/{lineId}` - Remove line item
- `POST /api/transactions/{id}/coupon` - Apply coupon
- `POST /api/transactions/{id}/complete` - Complete transaction
- `GET /api/transactions/rentals/overdue` - Get overdue rentals

## Data Models

### Role
- role_id (PK)
- name

### Employee
- employee_id (PK)
- username (unique)
- role_id (FK)
- first_name, last_name
- password_hash
- is_active
- created_at

### Item
- item_id + item_type (composite PK)
- name
- unit_price
- quantity_on_hand
- is_active
- created_at, updated_at

### Transaction
- transaction_id (PK)
- transaction_type ('SALE', 'RENTAL', 'RETURN')
- status ('PENDING', 'COMPLETED', 'CANCELLED')
- customer_id (FK)
- employee_id (FK)
- coupon_id (FK)
- subtotal, tax_amount, total_amount
- started_at, completed_at

### TransactionLine
- transaction_line_id (PK)
- transaction_id (FK)
- item_id + item_type (composite FK to Item)
- quantity, unit_price, line_total
- due_date (for RENTAL)
- returned (for RENTAL)

## Example Workflows

### Process a Sale
1. POST /api/transactions/sale/start → get transactionId
2. POST /api/transactions/{id}/items → add items (repeat as needed)
3. POST /api/transactions/{id}/coupon → apply coupon (optional)
4. POST /api/transactions/{id}/complete → finalize

### Process a Rental
1. POST /api/transactions/rental/start → get transactionId
2. POST /api/transactions/{id}/items → add rental items
3. POST /api/transactions/{id}/complete → finalize with due dates

### Process a Return
1. POST /api/transactions/return/start → link to original transaction
2. POST /api/transactions/{id}/items → add returned items
3. POST /api/transactions/{id}/complete → finalize

## Error Handling

All endpoints return consistent error responses:
```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Detailed error message"
}
```

## Testing

Run unit tests:
```bash
mvn test
```

## Security Notes

- Passwords are validated against legacy format (LEGACY_ prefix) for backward compatibility
- New passwords are hashed using SHA-256
- All transactions are wrapped in @Transactional for data consistency
- SQL Server credentials should be stored in environment variables for production

## Future Enhancements

- JWT authentication for stateless API access
- Role-based access control (RBAC) filters
- Advanced reporting and analytics
- Batch import/export functionality
- Mobile app integration
- Multi-location support

## License

Internal use only
