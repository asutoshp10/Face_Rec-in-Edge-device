import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Intercept requests to add auth token if available
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Dashboard
export const fetchDashboardSummary = () => api.get('/dashboard-summary');

// Employees
export const fetchEmployees = (params?: { page?: number; limit?: number; search?: string }) =>
  api.get('/employees', { params });

export const fetchEmployeeById = (id: string) => api.get(`/employees/${id}`);

export const createEmployee = (data: { name: string; email: string }) =>
  api.post('/employees', data);

// Attendance
export const fetchAttendance = (params?: {
  page?: number;
  limit?: number;
  status?: string;
  date?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: string;
}) => api.get('/attendance', { params });

export const fetchEmployeeAttendance = (employeeId: string, params?: { page?: number; limit?: number }) =>
  api.get(`/attendance/${employeeId}`, { params });

export const createAttendance = (data: { employeeId: string; status: string; timestamp?: string }) =>
  api.post('/attendance', data);

export default api;
