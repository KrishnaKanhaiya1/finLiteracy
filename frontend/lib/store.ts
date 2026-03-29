import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface User {
  id: string;
  email: string;
  name: string;
  age?: number;
  language?: string;
  isAdmin?: boolean;
}

interface RiskProfile {
  risk_score: number;
  risk_category: string;
  recommendations?: string[];
}

interface AuthStore {
  user: User | null;
  token: string | null;
  riskProfile: RiskProfile | null;
  isLoading: boolean;
  error: string | null;
  
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setRiskProfile: (profile: RiskProfile) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      riskProfile: null,
      isLoading: true,
      error: null,

      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setRiskProfile: (riskProfile) => set({ riskProfile }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      logout: () => set({ user: null, token: null, riskProfile: null }),
    }),
    {
      name: 'navimoney-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        riskProfile: state.riskProfile,
      }),
    }
  )
);

interface AppStore {
  language: string;
  darkMode: boolean;
  sidebarOpen: boolean;

  setLanguage: (language: string) => void;
  setDarkMode: (darkMode: boolean) => void;
  setSidebarOpen: (open: boolean) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      language: 'en',
      darkMode: false,
      sidebarOpen: true,

      setLanguage: (language) => set({ language }),
      setDarkMode: (darkMode) => set({ darkMode }),
      setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    }),
    {
      name: 'navimoney-app',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        darkMode: state.darkMode,
      }),
    }
  )
);
