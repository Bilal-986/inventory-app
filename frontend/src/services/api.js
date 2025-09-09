import axios from 'axios';

const API_BASE_URL = 'http://localhost:8002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Products API
export const productsAPI = {
  getAll: () => api.get('/products/'),
  getById: (id) => api.get(`/products/${id}/`),
  create: (data) => api.post('/products/', data),
  update: (id, data) => api.put(`/products/${id}/`, data),
  delete: (id) => api.delete(`/products/${id}/`),
  getStockSummary: () => api.get('/products/stock_summary/'),
};

// Transactions API
export const transactionsAPI = {
  getAll: (params = {}) => api.get('/transactions/', { params }),
  getById: (id) => api.get(`/transactions/${id}/`),
  create: (data) => api.post('/transactions/', data),
  update: (id, data) => api.put(`/transactions/${id}/`, data),
  delete: (id) => api.delete(`/transactions/${id}/`),
  getSummary: (params = {}) => api.get('/transactions/summary/', { params }),
};

// Expenses API
export const expensesAPI = {
  getAll: (params = {}) => api.get('/expenses/', { params }),
  getById: (id) => api.get(`/expenses/${id}/`),
  create: (data) => api.post('/expenses/', data),
  update: (id, data) => api.put(`/expenses/${id}/`, data),
  delete: (id) => api.delete(`/expenses/${id}/`),
  getDailyTotals: (params = {}) => api.get('/expenses/daily_totals/', { params }),
};

// Reports API
export const reportsAPI = {
  getDaily: (params = {}) => api.get('/reports/daily/', { params }),
  getWeekly: (params = {}) => api.get('/reports/weekly/', { params }),
};

export default api; 