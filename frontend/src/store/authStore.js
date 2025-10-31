import { create } from 'zustand';
import axios from 'axios';

const API_BASE = '/api';

const authStore = create((set, get) => ({
  user: null,
  accessToken: null,
  loading: true,
  
  setAuth: (token, user) => set({ accessToken: token, user }),
  
  login: async (email, password) => {
    try {
      const { data } = await axios.post(`${API_BASE}/auth/login`, { email, password });
      set({ accessToken: data.accessToken, user: data.user, loading: false });
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
      return { success: true };
    } catch (err) {
      set({ loading: false });
      return { success: false, error: err.response?.data?.message || 'Login failed' };
    }
  },
  
  register: async (name, email, password) => {
    try {
      const { data } = await axios.post(`${API_BASE}/auth/register`, { name, email, password }, { withCredentials: true });
      set({ accessToken: data.accessToken, user: data.user, loading: false });
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
      return { success: true };
    } catch (err) {
      set({ loading: false });
      return { success: false, error: err.response?.data?.message || 'Registration failed' };
    }
  },
  
  logout: async () => {
    try {
      await axios.post(`${API_BASE}/auth/logout`, {}, { withCredentials: true });
    } finally {
      set({ user: null, accessToken: null });
      delete axios.defaults.headers.common['Authorization'];
    }
  },
  
  refresh: async () => {
    try {
      const { data } = await axios.post(`${API_BASE}/auth/refresh`, {}, { withCredentials: true });
      set({ accessToken: data.accessToken, user: data.user, loading: false });
      axios.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
    } catch {
      set({ user: null, accessToken: null, loading: false });
    }
  }
}));

export default authStore;


