'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { FiHome, FiGrid, FiBookmark, FiMessageSquare, FiLogOut, FiUser, FiDollarSign, FiShield, FiStar } from 'react-icons/fi';

const DashboardLayout = ({ children }) => {
  const pathname = usePathname();
  const { admin, logoutAdmin, loading } = useAdminAuth();

  const menuItems = [
    { name: 'Overview', path: '/dashboard', icon: <FiHome /> },
    { name: 'Tractors Catalog', path: '/dashboard/tractors', icon: <FiGrid /> },
    { name: 'Brand Houses', path: '/dashboard/brands', icon: <FiBookmark /> },
    { name: 'Lead Enquiries', path: '/dashboard/enquiries', icon: <FiMessageSquare /> },
    { name: 'Loan Applications', path: '/dashboard/loans', icon: <FiDollarSign /> },
    { name: 'Insurance Requests', path: '/dashboard/insurance', icon: <FiShield /> },
    { name: 'Customer Reviews', path: '/dashboard/reviews', icon: <FiStar /> },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-sm font-bold text-gray-500">Checking administrator privileges...</p>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-dark-bg text-white shrink-0 flex flex-col justify-between border-r border-gray-800">
        <div>
          {/* Logo block */}
          <div className="h-28 flex items-center justify-center border-b border-gray-800 px-4">
            <div className="bg-white rounded-2xl p-1.5 w-full h-20 flex items-center justify-center shadow-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/logo.png" alt="ON ROAD TRACTOR" className="h-full w-auto object-contain" />
            </div>
          </div>

          <nav className="p-4 space-y-2">
            {menuItems.map((item) => {
              const active = pathname === item.path;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-primary-orange text-white'
                      : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-gray-800 flex flex-col gap-3">
          <div className="flex items-center gap-2 px-2 text-xs text-gray-400 font-semibold">
            <FiUser className="text-primary-orange" />
            <div className="truncate">
              <p className="text-white leading-tight">{admin.name}</p>
              <p className="text-[10px] text-gray-500 font-medium uppercase">{admin.role}</p>
            </div>
          </div>

          <button
            onClick={logoutAdmin}
            className="w-full bg-gray-800 hover:bg-red-950 text-gray-400 hover:text-red-400 font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-transparent hover:border-red-900"
          >
            <FiLogOut /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col min-w-0">
        
        {/* Top Header Bar */}
        <header className="h-20 bg-white border-b border-border-light flex items-center justify-between px-6 md:px-8 shrink-0">
          <h2 className="text-base font-extrabold text-dark-bg">Control Console Dashboard</h2>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="bg-primary-orange/10 text-primary-orange px-3 py-1 rounded-full uppercase tracking-wider text-[10px]">
              System Live
            </span>
          </div>
        </header>

        {/* Content Box */}
        <main className="flex-grow p-6 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>

    </div>
  );
};

export default DashboardLayout;
