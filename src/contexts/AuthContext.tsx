import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  username: string;
  role: 'pembeli' | 'admin';
}

interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string) => boolean;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (username: string, pass: string): boolean => {
    if (username === 'pembeli' && pass === '12345') {
      const userData = { username: 'pembeli', role: 'pembeli' as const };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      navigate('/');
      return true;
    }
    if (username === 'admin' && pass === 'admin123') {
      const userData = { username: 'admin', role: 'admin' as const };
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      navigate('/admin');
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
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