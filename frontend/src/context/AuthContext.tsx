import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

type Role = 'Admin' | 'Procurement Officer' | 'Manager' | 'Vendor';

interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface AuthContextType {
  user: User | null;
  login: (userData: User, token: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('vendorbridge_user');
    const token = document.cookie
      .split('; ')
      .find(row => row.startsWith('vendorbridge_token='))
      ?.split('=')[1];
      
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        // Ignore JSON error
      }
    }
  }, []);

  const login = (userData: User, token: string) => {
    setUser(userData);
    localStorage.setItem('vendorbridge_user', JSON.stringify(userData));
    // Set cookie valid for 7 days
    document.cookie = `vendorbridge_token=${token}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=strict`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('vendorbridge_user');
    document.cookie = 'vendorbridge_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
