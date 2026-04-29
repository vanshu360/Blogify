import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore auth state from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('blogify_auth');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user);
        setToken(parsed.token);
      } catch (e) {
        localStorage.removeItem('blogify_auth');
      }
    }
    setLoading(false);
  }, []);

  const saveAuth = (authData) => {
    localStorage.setItem('blogify_auth', JSON.stringify(authData));
    setUser(authData.user);
    setToken(authData.token);
  };

  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    saveAuth(data);
    return data;
  }, []);

  const register = useCallback(async (username, email, password) => {
    const { data } = await authAPI.register({ username, email, password });
    saveAuth(data);
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('blogify_auth');
    setUser(null);
    setToken(null);
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const { data } = await authAPI.updateProfile(profileData);
    // Update user in state and localStorage while preserving the token
    const stored = localStorage.getItem('blogify_auth');
    if (stored) {
      const parsed = JSON.parse(stored);
      parsed.user = data;
      localStorage.setItem('blogify_auth', JSON.stringify(parsed));
    }
    setUser(data);
    return data;
  }, []);

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    register,
    logout,
    updateProfile,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
