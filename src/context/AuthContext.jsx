import React, { createContext, useContext, useEffect, useState } from 'react';
import { subscribeToAuthState, login as loginService, logout as logoutService } from '../services/auth.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still checking, null = signed out
  const [error, setError] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(setUser);
    return unsubscribe;
  }, []);

  async function login(username, password) {
    setError('');
    try {
      const session = await loginService(username, password);
      setUser(session);
      return true;
    } catch (err) {
      setError(err.message || 'Login failed.');
      return false;
    }
  }

  async function logout() {
    await logoutService();
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    isLoading: user === undefined,
    error,
    login,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
