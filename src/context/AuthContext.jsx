import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiLogin, apiSignup, apiGetMe } from '../services/api';

const AuthContext = createContext();

const STORAGE_USER = 'canteen_user';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const saved = localStorage.getItem(STORAGE_USER);
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem(STORAGE_USER);
      }
    }
    if (!token) {
      setInitializing(false);
      return;
    }
    apiGetMe()
      .then((u) => {
        setUser(u);
        localStorage.setItem(STORAGE_USER, JSON.stringify(u));
      })
      .catch(() => {
        localStorage.removeItem('token');
        localStorage.removeItem(STORAGE_USER);
        setUser(null);
      })
      .finally(() => setInitializing(false));
  }, []);

  const login = useCallback(async (email, password) => {
    setError(null);
    const u = await apiLogin(email, password);
    setUser(u);
    localStorage.setItem(STORAGE_USER, JSON.stringify(u));
    return u;
  }, []);

  const register = useCallback(async (email, password, role, name) => {
    setError(null);
    const u = await apiSignup(name, email, password, role);
    setUser(u);
    localStorage.setItem(STORAGE_USER, JSON.stringify(u));
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem(STORAGE_USER);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, error, login, register, logout, initializing }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
