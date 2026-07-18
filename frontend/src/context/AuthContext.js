'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/auth/profile');
        setUser(data);
      } catch (error) {
        console.error('Session expired or invalid token');
        localStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      setUser(data);
      
      // Sync guest wishlist if any
      const guestWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      if (guestWishlist.length > 0) {
        const syncRes = await api.post('/auth/sync-wishlist', { wishlistIds: guestWishlist });
        setUser((prev) => ({ ...prev, wishlist: syncRes.data.wishlist }));
        localStorage.removeItem('wishlist');
      }
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, phone, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', { name, email, phone, password });
      localStorage.setItem('token', data.token);
      setUser(data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const toggleWishlistApi = async (tractorId) => {
    if (!user) return false;
    try {
      const { data } = await api.post('/auth/wishlist', { tractorId });
      setUser((prev) => ({ ...prev, wishlist: data.wishlist }));
      return true;
    } catch (error) {
      console.error('Error toggling wishlist', error);
      return false;
    }
  };

  const toggleSaveDealerApi = async (dealerId) => {
    if (!user) return false;
    try {
      const { data } = await api.post('/auth/save-dealer', { dealerId });
      setUser((prev) => ({ ...prev, savedDealers: data.savedDealers }));
      return true;
    } catch (error) {
      console.error('Error saving dealer', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        toggleWishlistApi,
        toggleSaveDealerApi,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
