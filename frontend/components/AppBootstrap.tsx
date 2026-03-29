'use client';

import { useEffect, useRef } from 'react';
import { apiClient } from '@/lib/api';
import { useAuthStore, useAppStore } from '@/lib/store';

export function AppBootstrap() {
  const initializedRef = useRef(false);
  const { user, setUser, setRiskProfile, setLoading, logout } = useAuthStore();
  const { darkMode } = useAppStore();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (initializedRef.current) {
      return;
    }
    initializedRef.current = true;

    const restoreSession = async () => {
      setLoading(true);
      try {
        apiClient.hydrateFromStorage();
        if (!apiClient.hasToken()) {
          return;
        }

        if (!user) {
          const profileResponse = await apiClient.getProfile();
          setUser(profileResponse.user);
          if (profileResponse.user?.riskProfile) {
            setRiskProfile(profileResponse.user.riskProfile);
          }
        }
      } catch {
        apiClient.clearToken();
        logout();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, [logout, setLoading, setRiskProfile, setUser, user]);

  return null;
}
