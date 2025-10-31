import { create } from 'zustand';
import type { AuthState } from '../../types';



export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('vyapar-token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('vyapar-token'),
  login: (token, user) => {
    localStorage.setItem('vyapar-token', token);
    set({ token, user, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('vyapar-token');
    set({ token: null, user: null, isAuthenticated: false });
  },
  setUser: (user) => set({ user }),
}));
