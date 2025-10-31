import axios from 'axios';
import { useAuthStore } from '../store';

// --- CONFIGURATION ---
export const API_URL = 'http://localhost:5001/api'; // Change to your backend URL in production

export const api = axios.create({
  baseURL: API_URL,
});

// Axios interceptor to add the JWT token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
