'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { FiMail, FiLock, FiUser, FiPhone, FiKey } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { user, login, register, loading } = useAuth();
  const router = useRouter();

  const [isLoginView, setIsLoginView] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Form Fields State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  // OTP Simulation State
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpSentCode] = useState('1234'); // hardcoded mock OTP for testing

  useEffect(() => {
    if (user) {
      router.push('/profile');
    }
  }, [user, router]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await login(email, password);
    if (!res.success) {
      setErrorMsg(res.message);
    }
  };

  const handleRegisterClick = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name || !email || !phone || !password) {
      setErrorMsg('Please populate all registration fields.');
      return;
    }
    // Launch Mock OTP step
    setShowOtpScreen(true);
  };

  const handleOtpVerify = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (otpCode !== otpSentCode) {
      setErrorMsg('Invalid verification OTP code. Use default: 1234');
      return;
    }
    
    // Complete registration
    const res = await register(name, email, phone, password);
    if (res.success) {
      router.push('/profile');
    } else {
      setErrorMsg(res.message);
      setShowOtpScreen(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="bg-white border border-border-light rounded-3xl p-6 md:p-8 shadow-premium space-y-6">
        
        <div className="text-center flex flex-col items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="ON ROAD TRACTOR" className="w-[260px] h-auto object-contain mb-4 mx-auto" />
          <h2 className="text-2xl font-black text-dark-bg">
            {showOtpScreen ? 'Verify Phone OTP' : isLoginView ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {showOtpScreen
              ? 'Enter the 4-digit code sent to your phone'
              : isLoginView
              ? 'Sign in to access wishlists, compare logs & enquiries'
              : 'Register to connect with authorized showrooms'}
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-100 text-red-600 text-xs font-bold p-3.5 rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        {/* 1. OTP Verification Screen */}
        {showOtpScreen ? (
          <form onSubmit={handleOtpVerify} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block">OTP Verification Code</label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Enter 1234 to verify"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-primary-orange"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiKey size={16} /></span>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 text-xs rounded-xl shadow cursor-pointer transition-colors"
            >
              Verify & Complete Registration
            </button>
            <button
              type="button"
              onClick={() => setShowOtpScreen(false)}
              className="w-full text-center text-xs text-gray-400 hover:underline mt-2"
            >
              Back to registration form
            </button>
          </form>
        ) : isLoginView ? (
          
          /* 2. Login Form View */
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:border-primary-orange"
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
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiLock size={16} /></span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 text-xs rounded-xl shadow cursor-pointer transition-colors"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsLoginView(false)}
                className="text-xs text-gray-400 hover:text-primary-orange font-semibold"
              >
                Dont have an account? Register here
              </button>
            </div>
          </form>
        ) : (
          
          /* 3. Registration Form View */
          <form onSubmit={handleRegisterClick} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block">Your Name</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiUser size={16} /></span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiMail size={16} /></span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-gray-400 block">Phone Number</label>
              <div className="relative">
                <input
                  type="tel"
                  required
                  placeholder="e.g. +91 99999 99999"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiPhone size={16} /></span>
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
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none"
                />
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"><FiLock size={16} /></span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 text-xs rounded-xl shadow cursor-pointer transition-colors"
            >
              Verify via OTP
            </button>
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsLoginView(true)}
                className="text-xs text-gray-400 hover:text-primary-orange font-semibold"
              >
                Already registered? Login here
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};

export default LoginPage;
