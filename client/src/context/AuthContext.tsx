'use client';

// ============================================================
// Auth Context — Global authentication state
// ============================================================

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, setAccessToken } from '@/lib/api-client';
import type { AuthResponse, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  refreshAuth: () => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Persist the token in the API client module
  const storeAuth = useCallback((authData: AuthResponse) => {
    setUser(authData.user);
    setToken(authData.accessToken);
    setAccessToken(authData.accessToken);
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    setToken(null);
    setAccessToken(null);
  }, []);

  // On mount: check existing session via /api/auth/me
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // First try to refresh (sets httpOnly cookie → new token)
        const refreshRes = await api.post<AuthResponse>('/api/auth/refresh');
        if (!cancelled && refreshRes.success && refreshRes.data) {
          storeAuth(refreshRes.data);
          setIsLoading(false);
          return;
        }

        // Fallback: try /me endpoint
        const meRes = await api.get<User>('/api/auth/me');
        if (!cancelled && meRes.success && meRes.data) {
          setUser(meRes.data);
        }
      } catch {
        // Not authenticated — that's fine
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [storeAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/api/auth/login', { email, password });
    if (res.success && res.data) {
      storeAuth(res.data);
      return { success: true };
    }
    return { success: false, message: res.message || 'Login failed' };
  }, [storeAuth]);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await api.post<AuthResponse>('/api/auth/register', { name, email, password });
    if (res.success && res.data) {
      storeAuth(res.data);
      return { success: true };
    }
    return { success: false, message: res.message || 'Registration failed' };
  }, [storeAuth]);

  const logout = useCallback(async () => {
    await api.post('/api/auth/logout');
    clearAuth();
  }, [clearAuth]);

  const refreshAuth = useCallback(async () => {
    const res = await api.post<AuthResponse>('/api/auth/refresh');
    if (res.success && res.data) {
      storeAuth(res.data);
      return true;
    }
    clearAuth();
    return false;
  }, [storeAuth, clearAuth]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken: token,
      isLoading,
      isAuthenticated: !!user,
      login,
      register,
      logout,
      refreshAuth,
    }),
    [user, token, isLoading, login, register, logout, refreshAuth]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
