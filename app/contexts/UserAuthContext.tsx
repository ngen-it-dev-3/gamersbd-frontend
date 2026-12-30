// app/contexts/UserAuthContext.tsx
"use client";
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';

declare global {
  interface Window {
    gamersbdGoogleDisableAutoSelect?: () => void;
  }
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
  gender?: string; // ✅ ADDED
  createdAt?: string | Date;
  updatedAt?: string | Date;
  emailVerified?: boolean;
  status?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    discord?: string;
  };
  preferences?: {
    newsletter?: boolean;
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    pushNotifications?: boolean;
    language?: string;
    currency?: string;
    timezone?: string;
    theme?: string;
  };
  stats?: {
    totalOrders?: number;
    totalSpent?: number;
    reviewsWritten?: number;
    wishlistCount?: number;
    compareCount?: number;
    lastLoginAt?: string;
    loginCount?: number;
    accountAge?: number;
  };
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
    firstName?: string;
    lastName?: string;
    phone?: string;
    bio?: string;
    avatar?: string;
    gender?: string;
    createdAt?: string;
    updatedAt?: string;
    address?: any;
    social?: any;
    preferences?: any;
    stats?: any;
  };
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
  confirmPassword: string;
}

interface UpdateProfileData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
  gender?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
  };
  social?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
    linkedin?: string;
    discord?: string;
  };
  preferences?: {
    newsletter?: boolean;
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    pushNotifications?: boolean;
    language?: string;
    currency?: string;
    timezone?: string;
    theme?: string;
  };
}

interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

interface ForgotPasswordResponse {
  success: boolean;
  message: string;
}

interface ResetPasswordData {
  token: string;
  newPassword: string;
}

interface UserAuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  googleLogin: (credential: string) => Promise<void>;
  establishSession: (authToken: string, userData: User) => void;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  forgotPassword: (email: string) => Promise<ForgotPasswordResponse>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
  updateProfile: (profileData: UpdateProfileData) => Promise<void>;
  changePassword: (passwordData: ChangePasswordData) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const UserAuthContext = createContext<UserAuthContextType | undefined>(undefined);

export const useUserAuth = () => {
  const context = useContext(UserAuthContext);
  if (!context) {
    throw new Error('useUserAuth must be used within a UserAuthProvider');
  }
  return context;
};

export const UserAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // API URL from environment or default
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://gamersbd-api.onrender.com';

  // Helper function to get auth headers
  const getAuthHeaders = (authToken: string | null = token) => {
    return {
      'Authorization': `Bearer ${authToken}`,
      'Content-Type': 'application/json',
    };
  };

  // Check for stored token on mount
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const persistentToken = localStorage.getItem('userToken');
        const persistentUser = localStorage.getItem('userData');
        const sessionToken = sessionStorage.getItem('userToken');
        const sessionUser = sessionStorage.getItem('userData');
        const usePersistentStorage = Boolean(persistentToken && persistentUser);
        const storedToken = usePersistentStorage ? persistentToken : sessionToken;
        const storedUser = usePersistentStorage ? persistentUser : sessionUser;

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser) as User;
          setToken(storedToken);
          setUser(parsedUser);
          if (usePersistentStorage) {
            localStorage.setItem("gamersbd_user_id", String(parsedUser._id || ""));
          } else {
            sessionStorage.setItem("gamersbd_user_id", String(parsedUser._id || ""));
          }

          if (usePersistentStorage) {
            sessionStorage.removeItem('userToken');
            sessionStorage.removeItem('userData');
          } else {
            localStorage.removeItem('userToken');
            localStorage.removeItem('userData');
          }
          void refreshUser(storedToken);
        } else {
          localStorage.removeItem('userToken');
          localStorage.removeItem('userData');
          localStorage.removeItem('gamersbd_user_id');
          sessionStorage.removeItem('userToken');
          sessionStorage.removeItem('userData');
          sessionStorage.removeItem('gamersbd_user_id');
        }
      } catch {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('gamersbd_user_id');
        sessionStorage.removeItem('userToken');
        sessionStorage.removeItem('userData');
        sessionStorage.removeItem('gamersbd_user_id');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Refresh user data from server
  const refreshUser = async (storedToken: string | null = token) => {
    if (!storedToken) return;

    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'GET',
        headers: getAuthHeaders(storedToken),
      });

      const data = await response.json();
      const isCurrentToken =
        localStorage.getItem('userToken') === storedToken ||
        sessionStorage.getItem('userToken') === storedToken;

      if (response.ok && data.success && isCurrentToken) {
        const updatedUser = data.data;
        setUser(updatedUser);
        
        // Update storage
        if (localStorage.getItem('userData')) {
          localStorage.setItem('userData', JSON.stringify(updatedUser));
        }
        if (sessionStorage.getItem('userData')) {
          sessionStorage.setItem('userData', JSON.stringify(updatedUser));
        }
      } else if (response.status === 401 && isCurrentToken) {
        // Token expired or invalid
        logout();
      }
    } catch (error) {
      console.error('Error refreshing user:', error);
    }
  };

  const login = async (email: string, password: string, rememberMe: boolean = false) => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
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

      const { token: authToken, ...userData } = data.data;

      // Store based on rememberMe preference
      sessionStorage.removeItem('gamersbd_google_signed_out');
      if (rememberMe) {
        sessionStorage.removeItem('userToken');
        sessionStorage.removeItem('userData');
        localStorage.setItem('userToken', authToken);
        localStorage.setItem('userData', JSON.stringify(userData));
        localStorage.setItem('gamersbd_user_id', String(userData._id || ""));
      } else {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userData');
        localStorage.removeItem('gamersbd_user_id');
        sessionStorage.setItem('userToken', authToken);
        sessionStorage.setItem('userData', JSON.stringify(userData));
        sessionStorage.setItem('gamersbd_user_id', String(userData._id || ""));
      }

      setToken(authToken);
      setUser(userData as User);

      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const googleLogin = async (credential: string) => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/google`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential }),
      });
      const data: AuthResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Google sign-in failed');
      }

      const { token: authToken, ...userData } = data.data;
      sessionStorage.removeItem('gamersbd_google_signed_out');
      sessionStorage.removeItem('userToken');
      sessionStorage.removeItem('userData');
      sessionStorage.removeItem('gamersbd_user_id');
      localStorage.setItem('userToken', authToken);
      localStorage.setItem('userData', JSON.stringify(userData));
      localStorage.setItem('gamersbd_user_id', String(userData._id || ''));
      setToken(authToken);
      setUser(userData as User);
    } finally {
      setIsLoading(false);
    }
  };

  const establishSession = (authToken: string, userData: User) => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    localStorage.removeItem('gamersbd_user_id');
    sessionStorage.setItem('userToken', authToken);
    sessionStorage.setItem('userData', JSON.stringify(userData));
    sessionStorage.setItem('gamersbd_user_id', String(userData._id || ""));
    setToken(authToken);
    setUser(userData);
  };

  const register = async (userData: RegisterData) => {
    setIsLoading(true);

    try {
      const { firstName, lastName, email, password, phone } = userData;
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          name: `${firstName.trim()} ${lastName.trim()}`,
          email,
          password,
          phone,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Registration failed');
      }

      // After successful registration, automatically log in
      await login(userData.email, userData.password, false);
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email: string): Promise<ForgotPasswordResponse> => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to send reset email');
      }

      return {
        success: data.success,
        message: data.message,
      };
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (token: string, newPassword: string): Promise<void> => {
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token, newPassword }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to reset password');
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: UpdateProfileData): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/profile`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(profileData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update profile');
      }

      // Update user state with new data
      const updatedUser = { ...user, ...profileData, ...data.data } as User;
      setUser(updatedUser);

      // Update storage
      if (localStorage.getItem('userData')) {
        localStorage.setItem('userData', JSON.stringify(updatedUser));
      }
      if (sessionStorage.getItem('userData')) {
        sessionStorage.setItem('userData', JSON.stringify(updatedUser));
      }
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (passwordData: ChangePasswordData): Promise<void> => {
    if (!token) throw new Error('Not authenticated');

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/change-password`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(passwordData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to change password');
      }

      return;
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccount = async (): Promise<void> => {
    if (!token || !user) throw new Error('Not authenticated');

    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/users/${user._id}`, {
        method: 'DELETE',
        headers: getAuthHeaders(),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete account');
      }

      // Log out after deletion
      logout();
    } catch (error) {
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    sessionStorage.setItem('gamersbd_google_signed_out', '1');
    window.gamersbdGoogleDisableAutoSelect?.();

    // Clear all user storage
    localStorage.removeItem('userToken');
    localStorage.removeItem('userData');
    sessionStorage.removeItem('userToken');
    sessionStorage.removeItem('userData');
    
    setToken(null);
    setUser(null);
    
    // Navigate to home page
    router.push('/');
  };

  const updateUser = (userData: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...userData };
      setUser(updatedUser);
      
      // Update in storage
      if (localStorage.getItem('userData')) {
        localStorage.setItem('userData', JSON.stringify(updatedUser));
      }
      if (sessionStorage.getItem('userData')) {
        sessionStorage.setItem('userData', JSON.stringify(updatedUser));
      }
    }
  };

  return (
    <UserAuthContext.Provider value={{ 
      user, 
      token, 
      isLoading,
      login, 
      googleLogin,
      establishSession,
      register, 
      logout, 
      updateUser,
      refreshUser,
      forgotPassword,
      resetPassword,
      updateProfile,
      changePassword,
      deleteAccount,
    }}>
      {children}
    </UserAuthContext.Provider>
  );
};