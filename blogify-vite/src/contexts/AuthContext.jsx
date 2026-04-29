import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('userAuth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setToken(parsed.token);
      } catch (e) {
        localStorage.removeItem('userAuth');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    const authData = { token: data.token, user: data.user };
    localStorage.setItem('userAuth', JSON.stringify(authData));
    setUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const register = useCallback(async (username, email, password) => {
    const { data } = await authAPI.register({ username, email, password });
    const authData = { token: data.token, user: data.user };
    localStorage.setItem('userAuth', JSON.stringify(authData));
    setUser(data.user);
    setToken(data.token);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('userAuth');
    setUser(null);
    setToken(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const { data } = await authAPI.getProfile();
      const stored = localStorage.getItem('userAuth');
      if (stored) {
        const parsed = JSON.parse(stored);
        const updatedAuth = { ...parsed, user: { ...parsed.user, ...data } };
        localStorage.setItem('userAuth', JSON.stringify(updatedAuth));
      }
      setUser(prev => ({ ...prev, ...data }));
      return data;
    } catch (e) {
      // ignore
    }
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
    refreshProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
