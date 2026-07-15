import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/profile');
          setUser(res.data.user);
        } catch (error) {
          console.error('Error loading user profile:', error);
          // If network is offline, load from local storage
          if (error.message === 'Network Error' || !error.response) {
            const localUser = localStorage.getItem('local_user');
            if (localUser) {
              setUser(JSON.parse(localUser));
            } else {
              localStorage.removeItem('token');
              setUser(null);
            }
          } else {
            localStorage.removeItem('token');
            localStorage.removeItem('local_user');
            setUser(null);
          }
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      return res.data;
    } catch (error) {
      // Offline fallback
      if (error.message === 'Network Error' || !error.response) {
        const mockUser = {
          id: 'user-mock',
          name: email.split('@')[0],
          email: email,
          role: 'user',
          created_at: new Date().toISOString()
        };
        localStorage.setItem('token', 'mock-jwt-token');
        localStorage.setItem('local_user', JSON.stringify(mockUser));
        setUser(mockUser);
        return { user: mockUser, token: 'mock-jwt-token' };
      }
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/register', { name, email, password });
      localStorage.setItem('token', res.data.token);
      setUser(res.data.user);
      return res.data;
    } catch (error) {
      // Offline fallback
      if (error.message === 'Network Error' || !error.response) {
        const mockUser = {
          id: `user-${Date.now()}`,
          name: name,
          email: email,
          role: 'user',
          created_at: new Date().toISOString()
        };
        localStorage.setItem('token', 'mock-jwt-token');
        localStorage.setItem('local_user', JSON.stringify(mockUser));
        setUser(mockUser);
        return { user: mockUser, token: 'mock-jwt-token' };
      }
      setUser(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('local_user');
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('local_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
