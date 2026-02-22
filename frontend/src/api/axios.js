/**
 * axios.js — Configured Axios instance
 *
 * Base URL points to the Express backend.
 * In Docker: Nginx proxies /api/* to backend:5000, so we can use relative paths.
 * In local dev (npm run dev): Vite's proxy handles /api/* → localhost:5000.
 *
 * The interceptor automatically attaches the JWT token from localStorage
 * to every request that needs authentication.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // Relative URL — works both in Docker (Nginx proxy) and local dev (Vite proxy)
});

// Request interceptor: attach Bearer token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401 globally (token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear stale credentials and reload
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Only redirect if not already on auth pages
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
