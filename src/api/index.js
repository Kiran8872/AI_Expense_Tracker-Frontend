import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const API = axios.create({ baseURL: API_BASE_URL });

export const uploadExpense = (formData) => API.post('/expenses/upload', formData, {
  headers: {
    'Content-Type': 'multipart/form-data'
  }
});

export const fetchExpenses = (params) => API.get('/expenses', { params });
export const fetchExpenseById = (id) => API.get(`/expenses/${id}`);
export const updateExpense = (id, data) => API.put(`/expenses/${id}`, data);
export const deleteExpense = (id) => API.delete(`/expenses/${id}`);
