'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import api from '../utils/api';

const AdminAuthContext = createContext();

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const fetchAdminProfile = async () => {
      const token = localStorage.getItem('admin_token');
      if (!token) {
        setLoading(false);
        if (pathname !== '/login') {
          router.push('/login');
        }
        return;
      }
      try {
        const { data } = await api.get('/auth/profile');
        if (data.role === 'admin' || data.role === 'super_admin') {
          setAdmin(data);
        } else {
          localStorage.removeItem('admin_token');
          alert('Access Denied. Admins only.');
          router.push('/login');
        }
      } catch (error) {
        console.warn('Session expired');
        localStorage.removeItem('admin_token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchAdminProfile();
  }, [pathname, router]);

  const loginAdmin = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data.role === 'admin' || data.role === 'super_admin') {
        localStorage.setItem('admin_token', data.token);
        setAdmin(data);
        router.push('/dashboard');
        return { success: true };
      } else {
        return { success: false, message: 'Access Denied: Only administrators can sign in here.' };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Verify admin credentials.',
      };
    } finally {
      setLoading(false);
    }
  };

  const logoutAdmin = () => {
    localStorage.removeItem('admin_token');
    setAdmin(null);
    router.push('/login');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        loginAdmin,
        logoutAdmin,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => useContext(AdminAuthContext);
export default AdminAuthContext;
