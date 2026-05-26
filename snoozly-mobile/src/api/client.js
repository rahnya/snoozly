import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mockApi, MOCK_ENABLED } from './mockApi';

// ════════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════════
//
// ► Pour TESTER L'UI SANS BACKEND : laisse DEMO_MODE = true (par défaut)
//   Tout fonctionne avec des données locales en AsyncStorage.
//
// ► Pour CONNECTER AU VRAI BACKEND : DEMO_MODE = false
//   Et configure API_BASE_URL avec l'IP locale de ta machine
//   (pas localhost car le téléphone ne peut pas y accéder).
//
//   Trouve ton IP :
//   - macOS : ipconfig getifaddr en0
//   - Linux : hostname -I | awk '{print $1}'
//   - Windows : ipconfig (chercher "IPv4")
//
const DEMO_MODE = true;
const API_BASE_URL = 'http://192.168.1.42:4000/api';

// ════════════════════════════════════════════════════════════
// CLIENT AXIOS
// ════════════════════════════════════════════════════════════
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@snoozly_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['@snoozly_token', '@snoozly_user']);
    }
    return Promise.reject(error);
  }
);

// ════════════════════════════════════════════════════════════
// ENDPOINTS — bascule auto si DEMO_MODE
// ════════════════════════════════════════════════════════════
const useMock = DEMO_MODE && MOCK_ENABLED;

export const authApi = useMock ? mockApi.auth : {
  signup: (data) => api.post('/auth/signup', data),
  signin: (data) => api.post('/auth/signin', data),
  me: () => api.get('/auth/me'),
  updateOnboarding: (data) => api.patch('/auth/onboarding', data),
  updatePreferences: (data) => api.patch('/auth/preferences', data),
  skipOnboarding: () => api.post('/auth/skip-onboarding'),
};

export const capsulesApi = useMock ? mockApi.capsules : {
  list: (params) => api.get('/capsules', { params }),
  get: (id) => api.get(`/capsules/${id}`),
  slots: (id, params) => api.get(`/capsules/${id}/slots`, { params }),
};

export const reservationsApi = useMock ? mockApi.reservations : {
  create: (data) => api.post('/reservations', data),
  list: (params) => api.get('/reservations', { params }),
  get: (id) => api.get(`/reservations/${id}`),
  start: (id) => api.post(`/reservations/${id}/start`),
  extend: (id, data) => api.post(`/reservations/${id}/extend`, data),
  complete: (id, data) => api.post(`/reservations/${id}/complete`, data),
  cancel: (id) => api.delete(`/reservations/${id}`),
  stats: () => api.get('/reservations/stats/me'),
};

export const getApiError = (err) => {
  if (err?.response?.data?.error) return err.response.data.error;
  if (err?.message === 'Network Error') return 'Pas de connexion serveur';
  if (err?.message) return err.message;
  return 'Une erreur est survenue';
};

export const isDemoMode = useMock;
export default api;
