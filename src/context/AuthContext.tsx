import React, { createContext, useContext, useEffect, useState } from 'react';
import { CustomerProfile, ProviderProfile, User, UserRole } from '../types/index.ts';
import { api } from '../services/api.ts';

interface AuthContextType {
  user: User | null;
  customerProfile: CustomerProfile | null;
  providerProfile: ProviderProfile | null;
  token: string | null;
  isLoading: boolean;
  role: UserRole | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (payload: Record<string, unknown>) => Promise<void>;
  logout: () => void;
  quickLogin: (role: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN') => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [providerProfile, setProviderProfile] = useState<ProviderProfile | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('fixmate_token') || null;
  });
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const refreshUser = async () => {
    const savedToken = localStorage.getItem('fixmate_token');
    if (!savedToken) return;
    try {
      api.setToken(savedToken);
      const data = await api.getMe();
      setUser(data.user);
      setCustomerProfile(data.customerProfile || null);
      setProviderProfile(data.providerProfile || null);
      setToken(savedToken);
    } catch (err) {
      console.warn('Session expired or invalid, reset state:', err);
      localStorage.removeItem('fixmate_token');
      api.setToken(null);
      setUser(null);
      setToken(null);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      const data = await api.login(email, pass);
      setUser(data.user);
      setCustomerProfile(data.customerProfile || null);
      setProviderProfile(data.providerProfile || null);
      setToken(data.token);
      localStorage.setItem('fixmate_token', data.token);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (payload: Record<string, unknown>) => {
    setIsLoading(true);
    try {
      const data = await api.register(payload);
      setUser(data.user);
      setCustomerProfile(data.customerProfile || null);
      setProviderProfile(data.providerProfile || null);
      setToken(data.token);
      localStorage.setItem('fixmate_token', data.token);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('fixmate_token');
    api.setToken(null);
    setToken(null);
    setUser(null);
    setCustomerProfile(null);
    setProviderProfile(null);
  };

  const quickLogin = async (targetRole: 'CUSTOMER' | 'SERVICE_PROVIDER' | 'ADMIN') => {
    setIsLoading(true);
    let email = 'customer@fixmate.com';
    let pass = 'Customer@123';
    if (targetRole === 'SERVICE_PROVIDER') {
      email = 'rajesh.electrician@fixmate.com';
      pass = 'Rajesh@Elec1';
    }
    if (targetRole === 'ADMIN') {
      email = 'admin@fixmate.com';
      pass = 'Admin@FixMate2026';
    }

    try {
      const data = await api.login(email, pass);
      setUser(data.user);
      setCustomerProfile(data.customerProfile || null);
      setProviderProfile(data.providerProfile || null);
      setToken(data.token);
      localStorage.setItem('fixmate_token', data.token);
    } catch (err) {
      console.error('Quick login failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        customerProfile,
        providerProfile,
        token,
        isLoading,
        role: user ? user.role : null,
        login,
        register,
        logout,
        quickLogin,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
