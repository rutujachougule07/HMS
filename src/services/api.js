// INOCARE 360 – API Client Service with Axios
import axios from 'axios';

// Base API configuration (configurable via environment variable or default)
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://api.inocare360.com/v1';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

// Request Interceptor: Attach bearer token if authenticated
apiClient.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('inocare_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Graceful error logging or global dispatch
    console.warn('API Service Notice:', error?.message || 'Network request handled locally');
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (credentials) => {
    // In production: return apiClient.post('/auth/login', credentials);
    // Simulating immediate client response with mock fallback
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: {
            token: 'mock-jwt-token-inocare-360',
            user: {
              id: 'usr-9941',
              fullName: credentials.email.split('@')[0] || 'Johnathan Doe',
              email: credentials.email,
              role: 'patient',
            },
          },
        });
      }, 400);
    });
  },

  register: async (userData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: {
            success: true,
            message: 'User registered successfully',
            user: userData,
          },
        });
      }, 500);
    });
  },
};

export const appointmentService = {
  create: async (appointmentData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          data: {
            success: true,
            appointmentId: `apt-${Date.now().toString().slice(-4)}`,
            ...appointmentData,
          },
        });
      }, 400);
    });
  },
};

export default apiClient;
