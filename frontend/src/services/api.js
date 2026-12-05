import axios from 'axios';

const RAW_API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const API_ORIGIN = RAW_API_URL.startsWith('http')
  ? RAW_API_URL.replace(/\/api$/, '')
  : '';

const api = axios.create({
  baseURL: RAW_API_URL,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('villcraft_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('villcraft_token');
    }
    return Promise.reject(error);
  }
);

export function resolveMediaUrl(url) {
  if (!url) return `${API_ORIGIN}/uploads/demo/bamboo-basket.svg`;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads') && API_ORIGIN) {
    return `${API_ORIGIN}${url}`;
  }
  return url;
}

export default api;
