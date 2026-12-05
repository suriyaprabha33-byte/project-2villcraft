import React, { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const ROLE_DASHBOARD_MAP = {
  super_admin: '/dashboard/super-admin',
  deputy_director: '/dashboard/deputy-director',
  assistant_director: '/dashboard/assistant-director',
  field_officer: '/dashboard/field-officer',
  artisan: '/dashboard/artisan',
  customer: '/customer/dashboard',
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const token = localStorage.getItem('villcraft_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
    } catch {
      localStorage.removeItem('villcraft_token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMe();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('villcraft_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const registerCustomer = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('villcraft_token', data.token);
    setUser(data.user);
    return data.user;
  };

  const registerArtisan = async (payload) => {
    const { data } = await api.post('/auth/register-artisan', payload);
    localStorage.setItem('villcraft_token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('villcraft_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        registerCustomer,
        registerArtisan,
        logout,
        refreshUser: fetchMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
