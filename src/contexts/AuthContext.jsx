import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Load user on mount
  useEffect(() => {
    if (token) {
      loadUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const loadUser = async () => {
    try {
      const { user } = await api.auth.getCurrentUser();
      setUser(user);
    } catch (error) {
      console.error('Load user error:', error);
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const result = await api.auth.login({ email, password });
    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('token', result.token);
    return result;
  };

  const register = async (name, email, password, phone) => {
    const result = await api.auth.register({ name, email, password, phone });
    setToken(result.token);
    setUser(result.user);
    localStorage.setItem('token', result.token);
    return result;
  };

  const logout = () => {
    api.auth.logout();
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
  };

  const updateProfile = async (data) => {
    const result = await api.auth.updateProfile(data);
    setUser(result.user);
    return result;
  };

  const value = {
    user,
    loading,
    token,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

