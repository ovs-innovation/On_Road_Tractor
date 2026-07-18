'use client';

import React, { useState } from 'react';
import { FiMail, FiLock } from 'react-icons/fi';
import { useAdminAuth } from '../../context/AdminAuthContext';

const AdminLoginPage = () => {
  const { loginAdmin, loading } = useAdminAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await loginAdmin(email, password);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-bg px-4 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-orange/15 via-transparent to-transparent opacity-60 pointer-events-none" />
      
      <div className="bg-white rounded-3xl p-6 md:p-8 max-w-sm w-full border border-gray-800 space-y-6 relative shadow-2xl">
        <div className="text-center flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="ON ROAD TRACTOR" className="w-[220px] h-auto object-contain mb-3" />
          <h2 className="text-xl font-black text-dark-bg uppercase tracking-wide">ON ROAD TRACTOR</h2>
          <p className="text-xs text-gray-400 mt-1">Admin Dashboard Console Login</p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-3.5 rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-gray-400 block">Admin Email</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-primary-orange"
                placeholder="admin@onroadtractor.com"
              />
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiMail size={16} /></span>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-gray-400 block">Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-primary-orange"
                placeholder="••••••••"
              />
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiLock size={16} /></span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 text-xs rounded-xl shadow cursor-pointer transition-colors"
          >
            {loading ? 'Logging in...' : 'Sign In to Console'}
          </button>
        </form>

        <div className="text-center text-[10px] text-gray-400">
          <span>Use seeded credentials: admin@onroadtractor.com / adminpassword123</span>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
