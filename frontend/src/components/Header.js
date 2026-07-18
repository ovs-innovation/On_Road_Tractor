'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';
import { FiMenu, FiX, FiHeart, FiGitCommit, FiUser } from 'react-icons/fi';

const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { wishlistIds } = useWishlist();
  const { compareItems } = useCompare();

  const links = [
    { name: 'Home', path: '/' },
    { name: 'Tractors', path: '/tractors' },
    { name: 'Dealers', path: '/dealers' },
    { name: 'Compare', path: '/compare' },
    { name: 'Finance', path: '/finance' },
    { name: 'Insurance', path: '/insurance' },
    { name: 'Blogs & News', path: '/blogs' },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-border-light shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-2">
          {/* Fallback styling for logo */}
          <div className="relative flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="ON ROAD TRACTOR"
              className="h-[50px] md:h-[70px] w-auto object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <span className="hidden font-extrabold text-xl tracking-tight text-primary-orange">
              ON ROAD<span className="text-dark-bg"> TRACTOR</span>
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center space-x-8">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.path}
              className={`text-sm font-semibold tracking-wide transition-all ${
                pathname === link.path
                  ? 'text-primary-orange border-b-2 border-primary-orange pb-1'
                  : 'text-dark-bg hover:text-primary-orange'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Header Action Icons */}
        <div className="hidden lg:flex items-center space-x-6">
          <Link href="/compare" className="relative p-2 text-dark-bg hover:text-primary-orange transition-colors">
            <FiGitCommit size={22} />
            {compareItems.length > 0 && (
              <span className="absolute top-0 right-0 bg-primary-orange text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {compareItems.length}
              </span>
            )}
          </Link>
          
          <Link href="/wishlist" className="relative p-2 text-dark-bg hover:text-primary-orange transition-colors">
            <FiHeart size={22} />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-primary-orange text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/profile"
                className="flex items-center space-x-1 text-sm font-semibold text-dark-bg hover:text-primary-orange transition-colors"
              >
                <FiUser size={20} />
                <span>{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="text-xs px-3 py-1.5 border border-primary-orange text-primary-orange rounded-full hover:bg-primary-orange hover:text-white transition-all cursor-pointer font-semibold"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center space-x-1.5 bg-primary-orange text-white text-sm font-bold px-5 py-2.5 rounded-full hover:bg-hover-orange transition-all shadow-md"
            >
              <FiUser size={18} />
              <span>Login / Register</span>
            </Link>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden space-x-4">
          <Link href="/wishlist" className="relative p-2 text-dark-bg">
            <FiHeart size={22} />
            {wishlistIds.length > 0 && (
              <span className="absolute top-0 right-0 bg-primary-orange text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-dark-bg">
            {mobileOpen ? <FiX size={26} /> : <FiMenu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border-light bg-white/95 backdrop-blur-md px-4 pt-4 pb-6 space-y-3">
          {links.map((link) => (
            <Link
              key={link.name}
              href={link.path}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-2 rounded-md text-base font-semibold ${
                pathname === link.path
                  ? 'bg-primary-orange/10 text-primary-orange'
                  : 'text-dark-bg hover:bg-gray-100'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-4 border-t border-border-light flex flex-col space-y-3">
            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center space-x-2 text-base font-bold text-dark-bg"
                >
                  <FiUser size={22} />
                  <span>My Profile ({user.name})</span>
                </Link>
                <button
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="w-full text-center bg-gray-100 text-dark-bg font-bold py-2.5 rounded-full"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center bg-primary-orange text-white font-bold py-2.5 rounded-full shadow-md hover:bg-hover-orange"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
