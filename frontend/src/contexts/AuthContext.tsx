import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';

interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  bio: string;
  games_played: number;
  high_score: number;
  total_likes_given: number;
  friends_count: number;
  date_joined: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, password2: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get<User>('/auth/profile/');
      setUser(data);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('tfg_access');
    if (token) {
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [refreshUser]);

  const login = async (username: string, password: string) => {
    const data = await api.post<{ access: string; refresh: string }>('/auth/login/', { username, password });
    localStorage.setItem('tfg_access', data.access);
    localStorage.setItem('tfg_refresh', data.refresh);
    await refreshUser();
  };

  const register = async (username: string, email: string, password: string, password2: string) => {
    await api.post('/auth/register/', { username, email, password, password2 });
    await login(username, password);
  };

  const logout = () => {
    localStorage.removeItem('tfg_access');
    localStorage.removeItem('tfg_refresh');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
