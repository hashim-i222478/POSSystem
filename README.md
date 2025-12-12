# POS System - Complete Solution

A comprehensive Point-of-Sale (POS) system built with React frontend and Spring Boot backend. This modern, full-stack application provides complete transaction management, inventory control, employee management, and reporting capabilities for retail operations.

## Project Overview

This POS System is a full-stack web application designed to streamline retail operations with:
- **Real-time transaction processing** with dynamic item management
- **Inventory management** for both sale and rental items
- **Employee & role management** with authentication
- **Comprehensive reporting** and analytics
- **RESTful API backend** with Spring Boot
- **Responsive React frontend** for desktop and tablet devices

## Project Structure

```
POSSystem/
├── POSSystem-Frontend/          # React web interface
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   ├── pages/               # Page components (Login, Dashboard, etc.)
│   │   ├── services/            # API service layer
│   │   ├── App.js               # Main App component
│   │   └── index.js             # Entry point
│   ├── package.json             # Frontend dependencies
│   └── README.md                # Frontend-specific documentation
│
├── POSSystem-SpringBoot/        # Spring Boot backend API
│   ├── src/
│   │   ├── main/java/com/possystem/
│   │   │   ├── entity/          # JPA entities
│   │   │   ├── repository/      # Data access layer
│   │   │   ├── service/         # Business logic
│   │   │   ├── controller/      # REST endpoints
│   │   │   ├── dto/             # Data transfer objects
│   │   │   ├── exception/       # Custom exceptions
│   │   │   └── config/          # Configuration
│   │   └── resources/           # Configuration files
│   ├── pom.xml                  # Maven dependencies
│   └── README.md                # Backend-specific documentation
│
├── schema.sql                   # Database schema
├── migration.sql                # Database migration scripts
└── tests/                       # Test files
```

## Technology Stack

### Frontend
- **React** - UI library
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS processing
- **Axios** - HTTP client (via API service)

### Backend
- **Spring Boot** - Java web framework
- **Spring Data JPA** - ORM and data access
- **SQL Server** - Database
- **Maven** - Build automation

## Prerequisites

Before running the project, ensure you have installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - Comes with Node.js
- **Java Development Kit (JDK)** (11 or higher) - [Download](https://www.oracle.com/java/technologies/downloads/)
- **Maven** (3.6 or higher) - [Download](https://maven.apache.org/download.cgi)
- **SQL Server** - Database server

## Quick Start

### 1. Database Setup

First, set up the database by running the schema and migration scripts:

```bash
# Using SQL Server Management Studio or sqlcmd
sqlcmd -S <server_name> -U <username> -P <password> -i schema.sql
sqlcmd -S <server_name> -U <username> -P <password> -i migration.sql
```

### 2. Backend Setup

```bash
# Navigate to Spring Boot project
cd POSSystem-SpringBoot

# Configure database connection in application.properties
# Update: spring.datasource.url, spring.datasource.username, spring.datasource.password

# Build the project
mvn clean install

# Run the Spring Boot application
mvn spring-boot:run
```

The backend API will be available at `http://localhost:8080`

### 3. Frontend Setup

```bash
# Navigate to React project
cd POSSystem-Frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will open at `http://localhost:3000`

## Features

### Authentication & Authorization
- Secure employee login with username and password
- Role-based access control (Admin, Cashier)
- Support for legacy password formats

### Cashier Terminal
- Real-time transaction processing
- Dynamic item management (add/remove items)
- Automatic tax calculations
- Coupon application and validation
- Support for SALE, RENTAL, and RETURN transaction types

### Inventory Management
- Track SALE and RENTAL items separately
- Real-time quantity updates
- Low stock alerts
- Bulk quantity adjustments
- Item pricing and tax management

### Employee Management
- Create and manage employees
- Role assignment and deactivation
- Employee lookup and filtering

### Reporting & Analytics
- Transaction history and reports
- Sales analytics
- Inventory reports
- Employee performance metrics

## API Documentation

For detailed API documentation, see [POSSystem-SpringBoot/README.md](POSSystem-SpringBoot/README.md)

Key endpoints include:
- `/api/auth/login` - Authentication
- `/api/employees` - Employee management
- `/api/items` - Inventory management
- `/api/transactions` - Transaction processing
- `/api/coupons` - Coupon management

## Testing

### Backend Tests
```bash
cd POSSystem-SpringBoot
mvn test
```

### API Testing
Refer to [API_TESTING_GUIDE.md](POSSystem-SpringBoot/API_TESTING_GUIDE.md) for comprehensive API testing instructions.

A Postman collection is provided: [POS_System_Postman_Collection.json](POSSystem-SpringBoot/POS_System_Postman_Collection.json)

## Development

### Frontend Development
- See [POSSystem-Frontend/README.md](POSSystem-Frontend/README.md) for frontend-specific instructions
- See [AUTHENTICATION_GUIDE.md](POSSystem-Frontend/AUTHENTICATION_GUIDE.md) for authentication implementation details

### Backend Development
- See [POSSystem-SpringBoot/README.md](POSSystem-SpringBoot/README.md) for backend-specific instructions
- See [DATABASE_INTEGRATION_GUIDE.md](POSSystem-SpringBoot/DATABASE_INTEGRATION_GUIDE.md) for database setup
- See [IMPLEMENTATION_SUMMARY.md](POSSystem-SpringBoot/IMPLEMENTATION_SUMMARY.md) for implementation details

## Building for Production

### Frontend
```bash
cd POSSystem-Frontend
npm run build
```

### Backend
```bash
cd POSSystem-SpringBoot
mvn clean package -DskipTests
```

## Troubleshooting

### Backend Connection Issues
- Verify SQL Server is running and accessible
- Check connection string in `application.properties`
- Ensure database schema and migrations are applied

### Frontend API Errors
- Confirm backend is running on `http://localhost:8080`
- Check CORS configuration in Spring Boot
- Verify API endpoints are correctly configured in `services/api.js`

### Port Conflicts
- Frontend default: `3000` - Change with `PORT=3001 npm start`
- Backend default: `8080` - Change in `application.properties`

## Documentation

- [Frontend Documentation](POSSystem-Frontend/README.md)
- [Backend Documentation](POSSystem-SpringBoot/README.md)
- [API Testing Guide](POSSystem-SpringBoot/API_TESTING_GUIDE.md)
- [Database Integration Guide](POSSystem-SpringBoot/DATABASE_INTEGRATION_GUIDE.md)
- [Implementation Summary](POSSystem-SpringBoot/IMPLEMENTATION_SUMMARY.md)

## Contributors

- i2222478
- i228784
- i222605

## License

This project is part of the Software Requirements Engineering course.

## Support

For issues, questions, or contributions, please refer to the individual component documentation or contact the development team.
