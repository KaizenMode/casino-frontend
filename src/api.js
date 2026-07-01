import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://casino-backend.onrender.com',
  headers: { 'Content-Type': 'application/json' },
});

export const getConfig = () => api.get('/game/config');
export const placeCrashBet = (data) => api.post('/bet/crash', data);
export const healthCheck = () => api.get('/health');
