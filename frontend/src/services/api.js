import axios from 'axios';

/**
 * Pre-configured Axios instance.
 * In development, Vite proxies "/api" to the Express server.
 * In production, set VITE_API_URL to the deployed backend URL.
 */
const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api`,
  timeout: 15000,
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ec-token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global 401 handling — expired/invalid token kicks user back to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && !err.config.url.includes('/auth/')) {
      localStorage.removeItem('ec-token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

/** Extract a human friendly message from an Axios error. */
export const errMsg = (e) =>
  e?.response?.data?.message || e?.message || 'Something went wrong';

export default api;
