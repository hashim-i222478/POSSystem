# POS System - Frontend

A modern React-based web interface for the Point-of-Sale (POS) system.

## Features

- **Login Authentication**: Secure employee authentication
- **Cashier Terminal**: Real-time transaction processing with item management
- **Inventory Management**: Add and manage sale/rental items
- **Employee Management**: Manage system users and roles
- **Reports & Analytics**: View system reports and analytics
- **Responsive Design**: Works on desktop and tablet devices

## Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the project directory:
```bash
cd POSSystem-Frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# .env file already configured with default values
# REACT_APP_API_URL=http://localhost:8080
```

### Running the Application

Start the development server:
```bash
npm start
```

The application will open at `http://localhost:3000`

### Building for Production

```bash
npm run build
```

## API Integration

The frontend connects to the Spring Boot backend via:
- **Base URL**: `http://localhost:8080/api`
- **Proxy**: Configured in `package.json` for development

All API calls are made through `/src/services/api.js`

## Demo Credentials

```
Username: admin
Password: LEGACY_password123
```

## Project Structure

```
POSSystem-Frontend/
├── public/              # Static files
├── src/
│   ├── components/      # Reusable components
│   ├── pages/           # Page components
│   ├── services/        # API services
│   ├── App.js          # Main app component
│   ├── index.js        # Entry point
│   └── index.css       # Global styles
├── package.json        # Dependencies
├── tailwind.config.js  # Tailwind configuration
└── README.md
```

## Available Pages

- `/login` - Login page
- `/dashboard` - Dashboard overview
- `/cashier` - POS cashier terminal
- `/inventory` - Inventory management
- `/employees` - Employee management
- `/reports` - Reports and analytics

## Styling

The project uses Tailwind CSS for styling. Configuration is in `tailwind.config.js`

## Technologies Used

- React 18.2.0
- React Router DOM 6.20.0
- Axios 1.6.2
- Tailwind CSS 3.3.0
