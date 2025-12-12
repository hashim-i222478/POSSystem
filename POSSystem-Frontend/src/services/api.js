import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Auth Service
export const authService = {
  login: (username, password) =>
    api.post('/auth/login', { username, password }),
};

// Transaction Service
export const transactionService = {
  startSale: (employeeId, customerId) =>
    api.post('/transactions/sale/start', { employeeId, customerId }),
  startRental: (employeeId, customerId) =>
    api.post('/transactions/rental/start', { employeeId, customerId }),
  startReturn: (employeeId, originalTransactionId) =>
    api.post('/transactions/return/start', { employeeId, originalTransactionId }),
  getTransaction: (id) =>
    api.get(`/transactions/${id}`),
  addLineItem: (transactionId, itemId, itemType, quantity) =>
    api.post(`/transactions/${transactionId}/items`, { itemId, itemType, quantity }),
  removeLineItem: (transactionId, lineId) =>
    api.delete(`/transactions/${transactionId}/items/${lineId}`),
  applyCoupon: (transactionId, couponCode) =>
    api.post(`/transactions/${transactionId}/coupon`, { couponCode }),
  completeTransaction: (transactionId) =>
    api.post(`/transactions/${transactionId}/complete`),
  getOverdueRentals: () =>
    api.get('/transactions/rentals/overdue'),
  getAllTransactions: () =>
    api.get('/transactions'),
};

// Item Service
export const itemService = {
  getSaleItems: () =>
    api.get('/items/sale'),
  getRentalItems: () =>
    api.get('/items/rental'),
  getItem: (itemId, itemType) =>
    api.get(`/items/${itemId}/${itemType}`),
  getLowStockItems: () =>
    api.get('/items/stock/low'),
  createItem: (itemId, itemType, name, unitPrice, quantityOnHand) =>
    api.post('/items', { itemId, itemType, name, unitPrice, quantityOnHand }),
  updateItem: (itemId, itemType, data) =>
    api.put(`/items/${itemId}/${itemType}`, data),
  adjustQuantity: (itemId, itemType, quantityAdjustment) =>
    api.post(`/items/${itemId}/${itemType}/adjust`, { quantityAdjustment }),
  deleteItem: (itemId, itemType) =>
    api.delete(`/items/${itemId}/${itemType}`),
};

// Employee Service
export const employeeService = {
  getAllEmployees: () =>
    api.get('/employees'),
  getEmployee: (id) =>
    api.get(`/employees/${id}`),
  createEmployee: (data) =>
    api.post('/employees', data),
  updateEmployee: (id, data) =>
    api.put(`/employees/${id}`, data),
  deleteEmployee: (id) =>
    api.delete(`/employees/${id}`),
};

// Customer Service
export const customerService = {
  getAllCustomers: () =>
    api.get('/customers'),
  getCustomer: (id) =>
    api.get(`/customers/${id}`),
  createCustomer: (data) =>
    api.post('/customers', data),
  updateCustomer: (id, data) =>
    api.put(`/customers/${id}`, data),
};

// Coupon Service
export const couponService = {
  getAllCoupons: () =>
    api.get('/coupons'),
  createCoupon: (data) =>
    api.post('/coupons', data),
};

// Health Check
export const healthService = {
  ping: () =>
    api.get('/health/ping'),
};

export default api;
