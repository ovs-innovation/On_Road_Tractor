'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  FiGrid, FiBookmark, FiMessageSquare, FiTrendingUp, FiUser, 
  FiDollarSign, FiShield, FiStar, FiEye, FiActivity, FiAward, 
  FiBookOpen, FiTv, FiShare2 
} from 'react-icons/fi';
import api from '../../utils/api';

const DashboardOverview = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDealers: 0,
    totalTractors: 0,
    totalImplements: 0,
    totalHarvesters: 0,
    totalBrands: 0,
    totalCategories: 0,
    totalBlogs: 0,
    totalNews: 0,
    totalReviews: 0,
    totalEnquiries: 0,
    totalLoanRequests: 0,
    totalInsuranceRequests: 0,
    todayVisitors: 0,
    monthlyVisitors: 0,
  });
  const [latestEnquiries, setLatestEnquiries] = useState([]);
  const [latestUsers, setLatestUsers] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/admin/stats');
        setStats(data.counts || {});
        setLatestEnquiries(data.latestEnquiries || []);
        setLatestUsers(data.latestUsers || []);
        setRecentReviews(data.recentReviews || []);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardStats();
  }, []);

  const cardList = [
    { title: 'Total Users', value: stats.totalUsers, icon: <FiUser size={18} />, link: '#', color: 'text-blue-500 bg-blue-50' },
    { title: 'Total Dealers', value: stats.totalDealers, icon: <FiTrendingUp size={18} />, link: '#', color: 'text-emerald-500 bg-emerald-50' },
    { title: 'Tractors Catalog', value: stats.totalTractors, icon: <FiGrid size={18} />, link: '/dashboard/tractors', color: 'text-primary-orange bg-primary-orange/10' },
    { title: 'Total Implements', value: stats.totalImplements, icon: <FiAward size={18} />, link: '#', color: 'text-indigo-500 bg-indigo-50' },
    { title: 'Total Harvesters', value: stats.totalHarvesters, icon: <FiTv size={18} />, link: '#', color: 'text-rose-500 bg-rose-50' },
    { title: 'Brand Houses', value: stats.totalBrands, icon: <FiBookmark size={18} />, link: '/dashboard/brands', color: 'text-purple-500 bg-purple-50' },
    { title: 'Total Categories', value: stats.totalCategories, icon: <FiShare2 size={18} />, link: '#', color: 'text-slate-500 bg-slate-50' },
    { title: 'Total Blogs', value: stats.totalBlogs, icon: <FiBookOpen size={18} />, link: '#', color: 'text-teal-500 bg-teal-50' },
    { title: 'Total News', value: stats.totalNews, icon: <FiActivity size={18} />, link: '#', color: 'text-orange-500 bg-orange-50' },
    { title: 'Customer Reviews', value: stats.totalReviews, icon: <FiStar size={18} />, link: '/dashboard/reviews', color: 'text-amber-500 bg-amber-50' },
    { title: 'Lead Enquiries', value: stats.totalEnquiries, icon: <FiMessageSquare size={18} />, link: '/dashboard/enquiries', color: 'text-cyan-500 bg-cyan-50' },
    { title: 'Loan Requests', value: stats.totalLoanRequests, icon: <FiDollarSign size={18} />, link: '/dashboard/loans', color: 'text-green-500 bg-green-50' },
    { title: 'Insurance Requests', value: stats.totalInsuranceRequests, icon: <FiShield size={18} />, link: '/dashboard/insurance', color: 'text-red-500 bg-red-50' },
    { title: "Today's Visitors", value: stats.todayVisitors, icon: <FiEye size={18} />, link: '#', color: 'text-sky-500 bg-sky-50' },
    { title: 'Monthly Visitors', value: stats.monthlyVisitors, icon: <FiEye size={18} />, link: '#', color: 'text-pink-500 bg-pink-50' },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-orange"></div>
        <p className="text-sm font-bold text-gray-500">Retrieving control console stats diagnostics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      
      {/* 1. Upper Grid Stats Cards */}
      <section className="space-y-4">
        <h3 className="font-extrabold text-base text-dark-bg">System Summary Diagnostics</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {cardList.map((card, idx) => (
            <div key={idx} className="bg-white border border-border-light rounded-2xl p-4 shadow-sm flex items-center justify-between transition-transform hover:-translate-y-0.5">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">{card.title}</span>
                <span className="text-xl font-black text-dark-bg block">{card.value}</span>
                {card.link !== '#' && (
                  <Link href={card.link} className="text-[9px] font-bold text-primary-orange hover:underline block">
                    Manage Info
                  </Link>
                )}
              </div>
              <div className={`p-2.5 rounded-xl shrink-0 ${card.color}`}>
                {card.icon}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* 2. Recent Enquiries (Leads) Panel */}
        <section className="lg:col-span-8 bg-white border border-border-light rounded-3xl p-6 shadow-premium space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-extrabold text-base text-dark-bg">Recent Customer Leads</h3>
              <p className="text-xs text-gray-400 mt-0.5">Most recent quote requests, test drives, and EMI logs</p>
            </div>
            <Link
              href="/dashboard/enquiries"
              className="text-xs font-bold text-primary-orange hover:underline"
            >
              View All Leads
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="admin-table-header">Date</th>
                  <th className="admin-table-header">Customer</th>
                  <th className="admin-table-header">Scope</th>
                  <th className="admin-table-header">Interest Detail</th>
                  <th className="admin-table-header text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {latestEnquiries.map((enq) => (
                  <tr key={enq._id} className="border-b border-border-light hover:bg-slate-50/50">
                    <td className="admin-table-row">{new Date(enq.createdAt).toLocaleDateString()}</td>
                    <td className="admin-table-row font-bold text-dark-bg">
                      {enq.name}
                      <div className="text-[9px] text-gray-400 font-normal">{enq.phone}</div>
                    </td>
                    <td className="admin-table-row">
                      <span className="font-semibold uppercase text-primary-orange bg-primary-orange/5 px-2 py-0.5 rounded border border-primary-orange/15 text-[9px]">
                        {enq.type}
                      </span>
                    </td>
                    <td className="admin-table-row text-gray-500 max-w-[180px] truncate">"{enq.query}"</td>
                    <td className="admin-table-row text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        enq.status === 'completed' || enq.status === 'closed'
                          ? 'bg-gray-100 text-gray-600'
                          : enq.status === 'contacted'
                          ? 'bg-amber-50 text-amber-700 border border-amber-100'
                          : 'bg-primary-orange/10 text-primary-orange'
                      }`}>
                        {enq.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {latestEnquiries.length === 0 && (
                  <tr>
                    <td colSpan="5" className="p-8 text-center text-gray-400 font-medium">No leads received yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 3. Latest Registered Users Sidebar */}
        <section className="lg:col-span-4 bg-white border border-border-light rounded-3xl p-6 shadow-premium space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="font-extrabold text-base text-dark-bg">Latest User Registrations</h3>
            <p className="text-xs text-gray-400 mt-0.5">Most recent customer accounts created</p>
          </div>

          <div className="space-y-4">
            {latestUsers.map((u) => (
              <div key={u._id} className="flex items-center gap-3 text-xs border-b border-slate-50 pb-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-gray-500 uppercase text-xs shrink-0">
                  {u.name.charAt(0)}
                </div>
                <div className="truncate">
                  <p className="font-bold text-dark-bg truncate">{u.name}</p>
                  <p className="text-[10px] text-gray-400 truncate">{u.email} • {u.phone}</p>
                </div>
              </div>
            ))}
            {latestUsers.length === 0 && (
              <p className="text-xs text-gray-400 italic text-center py-6">No users registered.</p>
            )}
          </div>
        </section>

      </div>

      {/* 4. Recent Reviews Panel */}
      <section className="bg-white border border-border-light rounded-3xl p-6 shadow-premium space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-4">
          <div>
            <h3 className="font-extrabold text-base text-dark-bg">Recent Customer Reviews</h3>
            <p className="text-xs text-gray-400 mt-0.5">Recent feedback ratings submitted on tractors</p>
          </div>
          <Link
            href="/dashboard/reviews"
            className="text-xs font-bold text-primary-orange hover:underline"
          >
            Manage Reviews
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-500">
          {recentReviews.map((rev) => (
            <div key={rev._id} className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2">
              <div className="flex justify-between items-start">
                <div>
                  <h5 className="font-bold text-dark-bg line-clamp-1">{rev.name}</h5>
                  <span className="text-[9px] text-gray-400 block">{rev.tractor?.name || 'General Feedback'}</span>
                </div>
                <div className="flex text-amber-500 gap-0.5 items-center font-bold">
                  <FiStar className="fill-amber-500 text-[10px]" />
                  <span>{rev.rating}/5</span>
                </div>
              </div>
              <p className="italic line-clamp-2 text-gray-500">"{rev.comment}"</p>
              <div className="flex justify-between items-center pt-1">
                <span className="text-[9px] text-gray-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-wider ${
                  rev.approved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                }`}>
                  {rev.approved ? 'Published' : 'Moderation'}
                </span>
              </div>
            </div>
          ))}
          {recentReviews.length === 0 && (
            <p className="col-span-full text-center text-xs text-gray-400 py-6">No customer reviews submitted.</p>
          )}
        </div>
      </section>

    </div>
  );
};

export default DashboardOverview;
