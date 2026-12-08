"use client";

import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from "next/navigation";
import { API_ROOT_URL } from "@/services/apiBase";
import {
  getDefaultAdminPath,
  isAdminStaffRole,
} from "../auth/adminAccess";

interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  permissions?: string[];
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
  address?: any;
  social?: any;
}

interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    _id: string;
    name: string;
    email: string;
    role: string;
    token: string;
    permissions?: string[];
    firstName?: string;
    lastName?: string;
    phone?: string;
    bio?: string;
    avatar?: string;
    address?: any;
    social?: any;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  updateUser: (userData: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Start with true to check storage
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const clearStoredAuth = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
    };

    const initializeAuth = async () => {
      try {
        const persistentToken = localStorage.getItem('token');
        const persistentUser = localStorage.getItem('user');
        const sessionToken = sessionStorage.getItem('token');
        const sessionUser = sessionStorage.getItem('user');
        const usePersistentStorage = Boolean(persistentToken && persistentUser);
        const storedToken = usePersistentStorage ? persistentToken : sessionToken;
        const storedUser = usePersistentStorage ? persistentUser : sessionUser;

        if (storedToken && storedUser) {
          if (usePersistentStorage) {
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
          }

          const cachedUser: User = JSON.parse(storedUser);
          if (!isAdminStaffRole(cachedUser.role, cachedUser.permissions)) {
            clearStoredAuth();
            return;
          }

          let response: Response;
          try {
            response = await fetch(`${API_ROOT_URL}/auth/profile`, {
              headers: { Authorization: `Bearer ${storedToken}` },
            });
          } catch {
            if (active) {
              setToken(storedToken);
              setUser(cachedUser);
            }
            return;
          }
          if (response.status === 401 || response.status === 403) {
            clearStoredAuth();
            return;
          }
          if (response.ok) {
            const result = await response.json();
            if (
              !isAdminStaffRole(
                result.data?.role,
                result.data?.permissions,
              )
            ) {
              clearStoredAuth();
              return;
            }
            if (active) {
              setToken(storedToken);
              setUser(result.data);
              const isRemembered = Boolean(localStorage.getItem('token'));
              const targetStorage = isRemembered ? localStorage : sessionStorage;
              targetStorage.setItem('user', JSON.stringify(result.data));
            }
            return;
          }

          if (active) {
            setToken(storedToken);
            setUser(cachedUser);
          }
        }
      } catch (error) {
        clearStoredAuth();
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void initializeAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_ROOT_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data: AuthResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Login failed');
      }

      const { token, ...userData } = data.data;
      if (!isAdminStaffRole(userData.role, userData.permissions)) {
        throw new Error('This account does not have dashboard access');
      }

      // Store based on rememberMe preference
      if (rememberMe) {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('user', JSON.stringify(userData));
      }

      setToken(token);
      setUser(userData);

      router.push(getDefaultAdminPath(userData.role, userData.permissions));
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    // Clear all storage immediately
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    
    setToken(null);
    setUser(null);
    
    // Navigate to login - use replace to prevent back button issues
    router.replace('/admin/signin');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      
      // Update in storage
      if (localStorage.getItem('user')) {
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
      if (sessionStorage.getItem('user')) {
        sessionStorage.setItem('user', JSON.stringify(updatedUser));
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isLoading, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};