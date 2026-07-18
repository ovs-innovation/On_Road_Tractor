'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FiUser, FiHeart, FiBookmark, FiMessageSquare, FiLogOut, 
  FiDollarSign, FiShield, FiBell, FiStar, FiMapPin, FiLock, 
  FiEdit3, FiEye, FiActivity, FiArrowRight, FiCheckCircle, FiClock, FiTrash2
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useCompare } from '../../context/CompareContext';
import api from '../../utils/api';
import TractorCard from '../../components/TractorCard';

const ProfilePage = () => {
  const { user, loading, logout } = useAuth();
  const { addToCompare, removeFromCompare, toggleWishlistApi } = useAuth(); // AuthContext has helper API bindings
  const router = useRouter();

  const [activeTab, setActiveTab] = useState('Overview');
  const [profileData, setProfileData] = useState(null);
  const [dashboardStats, setDashboardStats] = useState({
    enquiriesCount: 0,
    wishlistCount: 0,
    compareCount: 0,
    loanRequestsCount: 0,
    insuranceRequestsCount: 0,
  });
  const [enquiries, setEnquiries] = useState([]);
  const [loans, setLoans] = useState([]);
  const [insurances, setInsurances] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [compareHistory, setCompareHistory] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [dataLoading, setDataLoading] = useState(true);

  // Edit Profile States
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [editState, setEditState] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editPincode, setEditPincode] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [profileMessage, setProfileMessage] = useState({ type: '', text: '' });

  const loadDashboardData = async () => {
    if (!user) return;
    setDataLoading(true);
    try {
      const [
        profileRes,
        statsRes,
        enquiriesRes,
        loansRes,
        insurancesRes,
        notificationsRes,
        reviewsRes,
        compareRes,
        recentRes,
      ] = await Promise.all([
        api.get('/auth/profile'),
        api.get('/auth/dashboard-stats'),
        api.get('/enquiries/my-enquiries'),
        api.get('/loans/my-loans'),
        api.get('/insurance/my-insurance'),
        api.get('/notifications'),
        api.get('/reviews/my-reviews'),
        api.get('/compare-history'),
        api.get('/auth/recently-viewed'),
      ]);

      setProfileData(profileRes.data);
      setDashboardStats(statsRes.data);
      setEnquiries(enquiriesRes.data || []);
      setLoans(loansRes.data || []);
      setInsurances(insurancesRes.data || []);
      setNotifications(notificationsRes.data || []);
      setReviews(reviewsRes.data || []);
      setCompareHistory(compareRes.data || []);
      setRecentlyViewed(recentRes.data || []);

      // Pre-fill edit forms
      setEditName(profileRes.data.name || '');
      setEditEmail(profileRes.data.email || '');
      setEditPhone(profileRes.data.phone || '');
      setEditPhoto(profileRes.data.profilePhoto || '');
      setEditState(profileRes.data.state || '');
      setEditCity(profileRes.data.city || '');
      setEditAddress(profileRes.data.address || '');
      setEditPincode(profileRes.data.pincode || '');
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    } else if (user) {
      loadDashboardData();
    }
  }, [user, loading]);

  if (loading || dataLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-orange mx-auto mb-4"></div>
        <p className="text-sm font-bold text-gray-500">Loading user profile & insights...</p>
      </div>
    );
  }

  if (!user || !profileData) return null;

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMessage({ type: '', text: '' });
    try {
      const updatePayload = {
        name: editName,
        email: editEmail,
        phone: editPhone,
        profilePhoto: editPhoto,
        state: editState,
        city: editCity,
        address: editAddress,
        pincode: editPincode,
      };
      if (editPassword) {
        updatePayload.password = editPassword;
      }
      const { data } = await api.put('/auth/profile', updatePayload);
      setProfileData(data);
      setEditPassword('');
      setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });
      loadDashboardData();
    } catch (err) {
      console.error(err);
      setProfileMessage({ type: 'error', text: err.response?.data?.message || 'Error updating profile.' });
    }
  };

  const handleMoveToCompare = (tractor) => {
    // Clear and set comparison dock in localStorage
    localStorage.setItem('compare', JSON.stringify([tractor]));
    alert('Model loaded into comparison dock! Add one more model from listings to compare.');
    router.push(`/tractors`);
  };

  const handleReopenComparison = (tractors) => {
    if (!tractors || tractors.length === 0) return;
    localStorage.setItem('compare', JSON.stringify(tractors));
    alert('Saved comparison opened! Redirecting to compare tool...');
    router.push('/compare');
  };

  const handleDeleteCompareHistory = async (id) => {
    if (!window.confirm('Remove this comparison from history?')) return;
    try {
      await api.delete(`/compare-history/${id}`);
      setCompareHistory(prev => prev.filter(item => item._id !== id));
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.put('/notifications/all/read');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const sidebarTabs = [
    { name: 'Overview', icon: <FiActivity /> },
    { name: 'Edit Profile', icon: <FiEdit3 /> },
    { name: 'Wishlist', icon: <FiHeart /> },
    { name: 'Compare History', icon: <FiEye /> },
    { name: 'My Enquiries', icon: <FiMessageSquare /> },
    { name: 'Loan Applications', icon: <FiDollarSign /> },
    { name: 'Insurance Requests', icon: <FiShield /> },
    { name: 'Notifications', icon: <FiBell /> },
    { name: 'Submitted Reviews', icon: <FiStar /> },
    { name: 'Saved Dealers', icon: <FiBookmark /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* 1. Welcome Header Banner */}
      <div className="bg-white border border-border-light rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-premium">
        <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
          <div className="w-16 h-16 rounded-full overflow-hidden border border-slate-200 shrink-0 bg-slate-50 flex items-center justify-center">
            {profileData.profilePhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={profileData.profilePhoto} alt={profileData.name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xl font-bold uppercase text-primary-orange">{profileData.name.charAt(0)}</span>
            )}
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-dark-bg">Welcome back, {profileData.name}!</h2>
            <p className="text-xs text-gray-400 mt-0.5">Role: <span className="uppercase text-primary-orange font-bold text-[10px]">{profileData.role}</span> • Member Since: {new Date(profileData.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            router.push('/');
          }}
          className="flex items-center gap-1.5 border border-red-200 text-red-500 bg-red-50/50 hover:bg-red-50 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-colors"
        >
          <FiLogOut /> Sign Out
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        
        {/* 2. Responsive Side Navigation */}
        <aside className="w-full lg:w-64 shrink-0 bg-white border border-border-light rounded-3xl p-4 space-y-1 shadow-premium">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-4 block mb-3">Dashboard Console</span>
          
          <nav className="flex flex-row lg:flex-col overflow-x-auto no-scrollbar gap-1 lg:gap-2 pb-2 lg:pb-0">
            {sidebarTabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                  activeTab === tab.name
                    ? 'bg-primary-orange text-white'
                    : 'text-gray-500 hover:bg-slate-50 hover:text-dark-bg'
                }`}
              >
                {tab.icon}
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* 3. Main Dashboard Content Panels */}
        <main className="flex-grow w-full bg-white border border-border-light rounded-3xl p-6 md:p-8 shadow-premium min-h-[500px]">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <div className="space-y-8 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Account Overview</h3>
                <p className="text-xs text-gray-400">Diagnostic summary stats and activity tracker</p>
              </div>

              {/* Stats Block Grid */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {[
                  { title: 'Total Enquiries', value: dashboardStats.enquiriesCount, color: 'text-blue-500 bg-blue-50/50 border-blue-100' },
                  { title: 'Wishlist items', value: dashboardStats.wishlistCount, color: 'text-rose-500 bg-rose-50/50 border-rose-100' },
                  { title: 'Compared Sets', value: compareHistory.length, color: 'text-emerald-500 bg-emerald-50/50 border-emerald-100' },
                  { title: 'Loan Requests', value: dashboardStats.loanRequestsCount, color: 'text-amber-500 bg-amber-50/50 border-amber-100' },
                  { title: 'Insurance Requests', value: dashboardStats.insuranceRequestsCount, color: 'text-purple-500 bg-purple-50/50 border-purple-100' },
                ].map((stat, idx) => (
                  <div key={idx} className={`border p-4 rounded-2xl flex flex-col justify-between space-y-1 shadow-sm ${stat.color}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">{stat.title}</span>
                    <span className="text-2xl font-black block">{stat.value}</span>
                  </div>
                ))}
              </div>

              {/* Saved Address Summary */}
              <div className="bg-slate-50 border rounded-2xl p-5 text-xs text-gray-500 space-y-3">
                <h4 className="font-extrabold text-sm text-dark-bg flex items-center gap-1.5"><FiMapPin className="text-primary-orange" /> Saved Address</h4>
                {profileData.address ? (
                  <div className="space-y-1">
                    <p className="font-semibold text-dark-bg">{profileData.address}</p>
                    <p>{profileData.city}, {profileData.state} - {profileData.pincode}</p>
                  </div>
                ) : (
                  <p className="italic text-gray-400">No primary shipping or dealer registry address provided yet. Go to Edit Profile to add.</p>
                )}
              </div>

              {/* Profile Details Snippet */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-500">
                <div className="border rounded-2xl p-5 space-y-2">
                  <h4 className="font-extrabold text-dark-bg uppercase tracking-widest text-[9px] mb-1">Profile Details</h4>
                  <p><span className="font-bold text-dark-bg">Full Name:</span> {profileData.name}</p>
                  <p><span className="font-bold text-dark-bg">Email ID:</span> {profileData.email}</p>
                  <p><span className="font-bold text-dark-bg">Phone:</span> {profileData.phone}</p>
                </div>
                <div className="border rounded-2xl p-5 space-y-2">
                  <h4 className="font-extrabold text-dark-bg uppercase tracking-widest text-[9px] mb-1">Location Details</h4>
                  <p><span className="font-bold text-dark-bg">City:</span> {profileData.city || 'N/A'}</p>
                  <p><span className="font-bold text-dark-bg">State:</span> {profileData.state || 'N/A'}</p>
                  <p><span className="font-bold text-dark-bg">Pincode:</span> {profileData.pincode || 'N/A'}</p>
                </div>
              </div>

              {/* Recently Viewed */}
              <div className="space-y-4 pt-2">
                <h4 className="font-extrabold text-sm text-dark-bg">Recently Viewed Models</h4>
                {recentlyViewed.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recentlyViewed.slice(0, 3).map((tractor) => (
                      <TractorCard key={tractor._id} tractor={tractor} />
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No recently viewed tractors tracked.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: EDIT PROFILE */}
          {activeTab === 'Edit Profile' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Modify Profile Details</h3>
                <p className="text-xs text-gray-400">Update account credentials and primary addresses</p>
              </div>

              {profileMessage.text && (
                <div className={`p-4 rounded-xl text-xs font-bold text-center border ${
                  profileMessage.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {profileMessage.text}
                </div>
              )}

              <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs text-gray-500 font-semibold">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Avatar / Profile Photo URL</label>
                    <input
                      type="text"
                      value={editPhoto}
                      onChange={(e) => setEditPhoto(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                      placeholder="e.g. https://domain.com/avatar.jpg"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">City</label>
                    <input
                      type="text"
                      value={editCity}
                      onChange={(e) => setEditCity(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">State</label>
                    <input
                      type="text"
                      value={editState}
                      onChange={(e) => setEditState(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Pincode</label>
                    <input
                      type="text"
                      value={editPincode}
                      onChange={(e) => setEditPincode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Full Address</label>
                  <textarea
                    rows="2"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    placeholder="e.g. House No. 42, Green Avenue"
                  />
                </div>

                <div className="border-t pt-4">
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">New Password (Leave blank to keep current)</label>
                  <input
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none"
                    placeholder="Enter new strong password"
                  />
                </div>

                <button
                  type="submit"
                  className="bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 px-8 rounded-xl cursor-pointer shadow transition-all uppercase"
                >
                  Save Profile Updates
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === 'Wishlist' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">My Wishlist</h3>
                <p className="text-xs text-gray-400">Your saved tractor models</p>
              </div>

              {profileData.wishlist?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {profileData.wishlist.map((t) => (
                    <div key={t._id} className="relative group">
                      <TractorCard tractor={t} />
                      <div className="absolute top-4 right-4 bg-white/95 px-3 py-1.5 rounded-xl border text-[10px] font-bold text-primary-orange shadow-md opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                        <button 
                          onClick={() => handleMoveToCompare(t)}
                          className="hover:underline cursor-pointer"
                        >
                          Compare
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No tractor models saved in your wishlist yet.</p>
              )}
            </div>
          )}

          {/* TAB 4: COMPARE HISTORY */}
          {activeTab === 'Compare History' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Comparison History</h3>
                <p className="text-xs text-gray-400">Reopen previous compared tractor combinations</p>
              </div>

              {compareHistory.length > 0 ? (
                <div className="space-y-4">
                  {compareHistory.map((item) => (
                    <div key={item._id} className="bg-slate-50 border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                      <div className="space-y-1.5">
                        <span className="font-bold text-gray-400 block text-[9px] uppercase">Compare Set: {new Date(item.createdAt).toLocaleDateString()}</span>
                        <div className="flex flex-wrap gap-2 items-center">
                          {item.tractors.map((t, idx) => (
                            <span key={t._id} className="bg-white border text-dark-bg font-bold px-2.5 py-1 rounded-lg">
                              {t.name}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2 w-full md:w-auto">
                        <button
                          onClick={() => handleReopenComparison(item.tractors)}
                          className="flex-1 md:flex-none bg-primary-orange hover:bg-hover-orange text-white font-bold px-4 py-2 rounded-xl text-[10px] cursor-pointer shadow-sm transition-all"
                        >
                          Reopen Compare
                        </button>
                        <button
                          onClick={() => handleDeleteCompareHistory(item._id)}
                          className="p-2 border border-slate-200 rounded-xl hover:text-red-500 hover:border-red-200 cursor-pointer"
                        >
                          <FiTrash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No comparison history saved yet.</p>
              )}
            </div>
          )}

          {/* TAB 5: MY ENQUIRIES */}
          {activeTab === 'My Enquiries' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">My Submitted Enquiries</h3>
                <p className="text-xs text-gray-400">Log of price quotes, callbacks and test drives</p>
              </div>

              {enquiries.length > 0 ? (
                <div className="space-y-4">
                  {enquiries.map((enq) => (
                    <div key={enq._id} className="bg-white border rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs text-gray-500 shadow-sm">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-dark-bg text-sm">Enquiry #{enq._id.substring(18)}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            enq.status === 'completed' || enq.status === 'closed'
                              ? 'bg-gray-100 text-gray-600'
                              : enq.status === 'contacted' || enq.status === 'processing'
                              ? 'bg-amber-50 border border-amber-100 text-amber-700'
                              : 'bg-primary-orange/10 text-primary-orange'
                          }`}>
                            {enq.status}
                          </span>
                        </div>
                        <p className="text-gray-400">
                          Scope: <span className="font-semibold text-gray-500 uppercase">{enq.type}</span> • Date: {new Date(enq.createdAt).toLocaleDateString()}
                        </p>
                        <p className="text-dark-bg font-medium mt-1">"{enq.query}"</p>
                      </div>

                      {enq.tractor && (
                        <div className="shrink-0 bg-slate-50 border px-4 py-2.5 rounded-xl text-right">
                          <span className="text-[9px] block text-gray-400 font-bold uppercase">Requested Model</span>
                          <span className="font-bold text-dark-bg text-xs">{enq.tractor.name}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No enquiries submitted yet.</p>
              )}
            </div>
          )}

          {/* TAB 6: LOAN APPLICATIONS */}
          {activeTab === 'Loan Applications' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Finance & Loan Applications</h3>
                <p className="text-xs text-gray-400">Applications submitted for dealer financing support</p>
              </div>

              {loans.length > 0 ? (
                <div className="space-y-4">
                  {loans.map((loan) => (
                    <div key={loan._id} className="bg-slate-50 border border-slate-200/50 p-5 rounded-2xl text-xs text-gray-500 space-y-3 shadow-sm">
                      <div className="flex justify-between items-center border-b pb-2">
                        <span className="font-bold text-dark-bg text-[11px]">Applied Bank: {loan.bank}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          loan.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : loan.status === 'rejected'
                            ? 'bg-red-50 text-red-700 border border-red-100'
                            : 'bg-primary-orange/10 text-primary-orange'
                        }`}>
                          {loan.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Loan Amount</span>
                          <span className="font-extrabold text-dark-bg">₹ {loan.loanAmount.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Down Payment</span>
                          <span className="font-extrabold text-dark-bg">₹ {loan.downPayment.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">EMI Preference</span>
                          <span className="font-extrabold text-dark-bg">{loan.emiPreference}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Model Reference</span>
                          <span className="font-extrabold text-dark-bg">{loan.tractor?.name || 'General Loan'}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No loan requests submitted yet.</p>
              )}
            </div>
          )}

          {/* TAB 7: INSURANCE REQUESTS */}
          {activeTab === 'Insurance Requests' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Insurance Requests</h3>
                <p className="text-xs text-gray-400">Applications submitted for tractor asset coverage</p>
              </div>

              {insurances.length > 0 ? (
                <div className="space-y-4">
                  {insurances.map((ins) => (
                    <div key={ins._id} className="bg-slate-50 border border-slate-200/50 p-5 rounded-2xl text-xs text-gray-500 space-y-3 shadow-sm">
                      <div className="flex justify-between items-center border-b pb-2">
                        <span className="font-bold text-dark-bg text-[11px]">Region: {ins.city}, {ins.state}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          ins.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : ins.status === 'cancelled'
                            ? 'bg-gray-100 text-gray-600'
                            : 'bg-primary-orange/10 text-primary-orange'
                        }`}>
                          {ins.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Tractor Model</span>
                          <span className="font-extrabold text-dark-bg">{ins.tractor?.name || 'General Vehicle'}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Estimated Value</span>
                          <span className="font-extrabold text-dark-bg">{ins.vehicleValue ? `₹ ${ins.vehicleValue.toLocaleString()}` : 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 font-bold uppercase text-[9px] block">Application Date</span>
                          <span className="font-extrabold text-dark-bg">{new Date(ins.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No insurance requests submitted yet.</p>
              )}
            </div>
          )}

          {/* TAB 8: NOTIFICATIONS */}
          {activeTab === 'Notifications' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center border-b pb-4">
                <div>
                  <h3 className="font-extrabold text-lg text-dark-bg">Inbox Messages</h3>
                  <p className="text-xs text-gray-400">Updates regarding your applications & requests</p>
                </div>
                {notifications.some(n => !n.read) && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-xs font-bold text-primary-orange hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {notifications.length > 0 ? (
                <div className="space-y-3">
                  {notifications.map((notif) => (
                    <div key={notif._id} className={`p-4 rounded-xl border flex gap-3 text-xs ${
                      notif.read ? 'bg-white border-slate-100 text-gray-500' : 'bg-primary-orange/5 border-primary-orange/10 text-dark-bg font-semibold'
                    }`}>
                      <div className="mt-0.5"><FiBell className={notif.read ? 'text-gray-400' : 'text-primary-orange'} /></div>
                      <div className="space-y-0.5">
                        <h5 className="font-bold text-dark-bg">{notif.title}</h5>
                        <p>{notif.message}</p>
                        <span className="text-[9px] text-gray-400 block pt-0.5">{new Date(notif.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">Your notification tray is empty.</p>
              )}
            </div>
          )}

          {/* TAB 9: SUBMITTED REVIEWS */}
          {activeTab === 'Submitted Reviews' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Submitted Reviews</h3>
                <p className="text-xs text-gray-400">Your ratings and review feedback logs</p>
              </div>

              {reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-gray-500 font-medium">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="bg-white border p-5 rounded-2xl space-y-3 shadow-sm">
                      <div className="flex justify-between items-start border-b pb-2">
                        <div>
                          <span className="font-bold text-dark-bg block">{rev.tractor?.name || 'General Feedback'}</span>
                          <span className="text-[9px] text-gray-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                          rev.approved ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                        }`}>
                          {rev.approved ? 'Published' : 'Under moderation'}
                        </span>
                      </div>
                      
                      <div className="flex text-amber-500 gap-0.5 font-bold">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <FiStar key={i} className="fill-amber-500" />
                        ))}
                      </div>

                      <p className="italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">You have not submitted any reviews yet.</p>
              )}
            </div>
          )}

          {/* TAB 10: SAVED DEALERS */}
          {activeTab === 'Saved Dealers' && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h3 className="font-extrabold text-lg text-dark-bg">Saved Dealers</h3>
                <p className="text-xs text-gray-400">Your favorite verified tractor showrooms</p>
              </div>

              {profileData.savedDealers?.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {profileData.savedDealers.map((d) => (
                    <div key={d._id} className="bg-white border p-5 rounded-2xl shadow-sm text-xs text-gray-500 space-y-3">
                      <div>
                        <h4 className="font-extrabold text-sm text-dark-bg">{d.name}</h4>
                        <span className="text-[9px] text-primary-orange font-bold uppercase tracking-wider">{d.city}, {d.state}</span>
                      </div>
                      <p className="line-clamp-2">{d.address}</p>
                      <div className="flex gap-2">
                        <a href={`tel:${d.phone}`} className="flex-1 bg-slate-50 hover:bg-slate-100 border text-center font-bold py-2 rounded-xl text-[10px] text-dark-bg transition-colors">
                          Call Showroom
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-xs text-gray-400 py-16">No saved dealer outlets.</p>
              )}
            </div>
          )}

        </main>

      </div>

    </div>
  );
};

export default ProfilePage;
