'use client';

import React, { useState, useEffect } from 'react';
import { FiHeart, FiGitCommit, FiDownload, FiStar, FiFileText } from 'react-icons/fi';
import api from '../../../../utils/api';
import { useAuth } from '../../../../context/AuthContext';
import { useWishlist } from '../../../../context/WishlistContext';
import { useCompare } from '../../../../context/CompareContext';
import EMICalculator from '../../../../components/EMICalculator';
import TractorCard from '../../../../components/TractorCard';
import { DetailSkeleton } from '../../../../components/Skeleton';

// Helper to format currency in Lakhs
const formatLakhs = (num) => {
  if (!num) return '';
  return `${(num / 100000).toFixed(2)} Lakh*`;
};

const TractorDetailPage = ({ params }) => {
  // Unwrap parameters safely for Next.js 15 App Router
  const resolvedParams = React.use(params);
  const slug = resolvedParams.slug;

  const { user } = useAuth();
  const { toggleWishlist, inWishlist } = useWishlist();
  const { compareItems, addToCompare, removeFromCompare } = useCompare();

  // Component Data State
  const [tractor, setTractor] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Interaction States
  const [activeImage, setActiveImage] = useState(0);
  const [rotateAngle, setRotateAngle] = useState(0);
  const [is360Mode, setIs360Mode] = useState(false);
  const [activeTab, setActiveTab] = useState('Specs');

  // Enquiry / Lead Form states
  const [actionTab, setActionTab] = useState('price');
  const [leadName, setLeadName] = useState('');
  const [leadPhone, setLeadPhone] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadCity, setLeadCity] = useState('');
  const [leadState, setLeadState] = useState('');
  const [timePref, setTimePref] = useState('10:00 AM - 12:00 PM');
  const [datePref, setDatePref] = useState('');
  const [vehicleVal, setVehicleVal] = useState('');
  
  // Finance Form states
  const [loanAmt, setLoanAmt] = useState('');
  const [downPay, setDownPay] = useState('');
  const [bankSelect, setBankSelect] = useState('State Bank of India (SBI)');
  const [emiPref, setEmiPref] = useState('5 Years');

  const [leadSubmitted, setLeadSubmitted] = useState(false);

  // Reviews states
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImages, setReviewImages] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/tractors/slug/${slug}`);
        setTractor(data);
        
        // Fetch related models from same category
        if (data) {
          const relRes = await api.get(`/tractors?category=${data.category}&limit=4`);
          setRelated(relRes.data.tractors?.filter((t) => t._id !== data._id) || []);
        }
      } catch (err) {
        console.error('Error loading details:', err);
      } finally {
        setLoading(false);
      }
    };
    if (slug) {
      loadDetails();
    }
  }, [slug]);

  // Log Recently Viewed on Tractor Detail load (if logged in)
  useEffect(() => {
    const logView = async () => {
      if (user && tractor?._id) {
        try {
          await api.post('/auth/recently-viewed', { tractorId: tractor._id });
        } catch (err) {
          console.warn('Recently viewed log failed', err);
        }
      }
    };
    logView();
  }, [user, tractor]);

  // Fetch reviews for this tractor
  const loadReviews = async () => {
    if (!tractor?._id) return;
    setReviewsLoading(true);
    try {
      const { data } = await api.get(`/reviews?tractor=${tractor._id}`);
      setReviews(data || []);
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [tractor]);

  // Auto-populate form details if user is logged in
  useEffect(() => {
    if (user) {
      setLeadName(user.name || '');
      setLeadPhone(user.phone || '');
      setLeadEmail(user.email || '');
      setLeadCity(user.city || '');
      setLeadState(user.state || '');
    }
  }, [user]);

  if (loading) {
    return <DetailSkeleton />;
  }

  if (!tractor) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold text-dark-bg">Model Not Found</h2>
        <p className="text-gray-400 mt-2">The tractor model you are seeking does not exist or has been archived.</p>
      </div>
    );
  }

  const isWished = inWishlist(tractor._id);
  const isComparing = compareItems.some((item) => item._id === tractor._id);

  const handleWishlistToggle = () => {
    toggleWishlist(tractor._id);
  };

  const handleCompareToggle = () => {
    if (isComparing) {
      removeFromCompare(tractor._id);
    } else {
      const res = addToCompare(tractor);
      if (!res.success) alert(res.message);
    }
  };

  // Process Form Submissions (for the 6 actions)
  const handleEngagementSubmit = async (e) => {
    e.preventDefault();
    try {
      if (actionTab === 'finance') {
        // Submit full loan request
        await api.post('/loans', {
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          tractor: tractor._id,
          loanAmount: Number(loanAmt),
          downPayment: Number(downPay),
          bank: bankSelect,
          emiPreference: emiPref,
        });
      } else if (actionTab === 'insurance') {
        // Submit full insurance request
        await api.post('/insurance', {
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          tractor: tractor._id,
          city: leadCity,
          state: leadState,
          vehicleValue: vehicleVal ? Number(vehicleVal) : undefined,
        });
      } else {
        // Submit standard/specialized enquiry
        let queryText = '';
        if (actionTab === 'price') {
          queryText = `Customer requested On-Road Price for ${tractor.name} in ${leadCity}, ${leadState}.`;
        } else if (actionTab === 'callback') {
          queryText = `Customer requested a callback. Preferred time: ${timePref}.`;
        } else if (actionTab === 'test_drive') {
          queryText = `Customer requested a test drive. Preferred date: ${datePref}.`;
        } else if (actionTab === 'brochure') {
          queryText = `Customer requested technical brochure download for ${tractor.name}.`;
        }

        await api.post('/enquiries', {
          name: leadName,
          email: leadEmail,
          phone: leadPhone,
          tractor: tractor._id,
          type: actionTab,
          query: queryText,
          city: leadCity,
          state: leadState,
        });

        if (actionTab === 'brochure') {
          triggerMockDownload();
        }
      }

      setLeadSubmitted(true);
    } catch (err) {
      console.error(err);
      alert('Error submitting request. Please try again.');
    }
  };

  const triggerMockDownload = () => {
    // Generate a simple CSV or text file to download
    const content = `ON ROAD TRACTOR - Official Leaflet\n\nModel: ${tractor.name}\nBrand: ${tractor.brand?.name}\nEngine Power: ${tractor.hp} HP\nLifting Capacity: ${tractor.specs?.hydraulics?.liftingCapacity || 1500} kg\nWarranty: ${tractor.specs?.warranty?.years || 5} Years\n\nFor exact quotes, contact local showroom at Delhi NCR, India.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${tractor.name.replace(/\s+/g, '_')}_Brochure.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      const imageList = reviewImages ? reviewImages.split(',').map((img) => img.trim()).filter(Boolean) : [];
      await api.post('/reviews', {
        tractor: tractor._id,
        rating: reviewRating,
        comment: reviewComment,
        images: imageList,
      });
      setReviewSubmitted(true);
      setReviewComment('');
      setReviewImages('');
      alert('Your review has been submitted for moderation! It will appear once approved by an administrator.');
      loadReviews();
    } catch (err) {
      console.error(err);
      alert('Error submitting review.');
    }
  };

  const handleDownloadBrochure = async () => {
    try {
      await api.post('/enquiries', {
        name: leadName || 'Guest User',
        email: leadEmail || 'guest@onroadtractor.com',
        phone: leadPhone || '0000000000',
        tractor: tractor._id,
        type: 'brochure',
        query: `Customer requested brochure download for ${tractor.name}.`,
        city: leadCity || 'N/A',
        state: leadState || 'N/A',
      });
      triggerMockDownload();
      setLeadSubmitted(true);
    } catch (err) {
      console.error('Error logging brochure request:', err);
      // Trigger download anyway for good UX
      triggerMockDownload();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* 1. Header Hero Card Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start bg-white border border-border-light rounded-3xl p-6 md:p-8 shadow-premium">
        
        {/* Media Block (Gallery & 360 Simulator) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center [perspective:1000px]">
            {is360Mode ? (
              <div className="relative w-full h-full flex flex-col items-center justify-center">
                {/* Simulated 360 Rotation using CSS 3D Y-Axis rotation */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tractor.images?.[0]}
                  alt="360 View"
                  style={{
                    transform: `rotateY(${rotateAngle}deg)`,
                    transition: 'transform 0.1s ease-out',
                  }}
                  className="h-4/5 w-auto object-contain drop-shadow-2xl"
                />
                
                {/* Rotate Range Slider */}
                <div className="absolute bottom-6 inset-x-8 bg-black/40 px-6 py-3 rounded-full backdrop-blur-md flex flex-col gap-1 items-center z-10">
                  <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">Drag to rotate 360°</span>
                  <input
                    type="range"
                    min="0"
                    max="360"
                    value={rotateAngle}
                    onChange={(e) => setRotateAngle(Number(e.target.value))}
                    className="w-full cursor-pointer accent-primary-orange"
                  />
                </div>
              </div>
            ) : (
              /* Standard Gallery View */
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={tractor.images?.[activeImage]}
                alt={tractor.name}
                className="h-full w-full object-cover"
              />
            )}

            {/* Simulated 360 Toggle Tag */}
            <button
              onClick={() => setIs360Mode(!is360Mode)}
              className="absolute top-4 left-4 text-[10px] font-bold tracking-wider uppercase bg-primary-orange text-white px-3 py-1.5 rounded-full cursor-pointer transition-colors shadow"
            >
              {is360Mode ? 'Standard Gallery' : '360° Rotate View'}
            </button>
          </div>

          {/* Image Thumbnails (Only visible when 360 is turned off) */}
          {!is360Mode && (
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {tractor.images?.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`relative w-24 h-16 rounded-xl overflow-hidden shrink-0 border-2 cursor-pointer transition-all ${
                    activeImage === idx ? 'border-primary-orange' : 'border-slate-200'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Pricing, Wishlist, Compare and Lead Actions */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-primary-orange uppercase tracking-widest">
                {tractor.brand?.name}
              </span>
              <div className="flex items-center text-amber-500 space-x-1 text-sm font-bold">
                <FiStar className="fill-amber-500" />
                <span>{tractor.rating?.toFixed(1) || '4.5'} ({tractor.reviewsCount || 0} reviews)</span>
              </div>
            </div>

            <h1 className="text-3xl font-extrabold text-dark-bg">{tractor.name}</h1>
            <p className="text-gray-400 text-xs mt-1">Utility class: {tractor.category} class tractor</p>
          </div>

          <div className="bg-slate-50 border border-slate-200/50 rounded-2xl p-5">
            <span className="text-xs text-gray-400 font-bold uppercase tracking-wider block">Estimated On-Road Price</span>
            <span className="text-2xl font-black text-dark-bg mt-1 block">
              ₹ {formatLakhs(tractor.minPrice)} - {formatLakhs(tractor.maxPrice)}
            </span>
            <span className="text-[10px] text-gray-400 mt-1 block">
              *Approximate Ex-Showroom. Check exact local RTO & Taxes below.
            </span>
          </div>

          {/* Floating Actions */}
          <div className="flex gap-4">
            <button
              onClick={handleWishlistToggle}
              className={`flex-1 py-3.5 px-4 border rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                isWished
                  ? 'bg-red-50 border-red-200 text-red-500'
                  : 'bg-white border-border-light text-dark-bg hover:bg-slate-50'
              }`}
            >
              <FiHeart size={16} className={isWished ? 'fill-red-500' : ''} />
              <span>{isWished ? 'Wishlisted' : 'Add to Wishlist'}</span>
            </button>

            <button
              onClick={handleCompareToggle}
              className={`flex-1 py-3.5 px-4 border rounded-xl font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                isComparing
                  ? 'bg-primary-orange/10 border-primary-orange/20 text-primary-orange'
                  : 'bg-white border-border-light text-dark-bg hover:bg-slate-50'
              }`}
            >
              <FiGitCommit size={16} />
              <span>{isComparing ? 'Comparing' : 'Compare Model'}</span>
            </button>
          </div>

          {/* Quick specs pill */}
          <div className="grid grid-cols-2 gap-3 text-center text-xs text-dark-bg">
            <div className="bg-slate-50 border border-border-light rounded-xl p-3">
              <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Engine Power</span>
              <span className="font-extrabold text-sm mt-0.5 block">{tractor.hp} HP</span>
            </div>
            <div className="bg-slate-50 border border-border-light rounded-xl p-3">
              <span className="text-[10px] text-gray-400 block uppercase tracking-wider">Warranty Scope</span>
              <span className="font-extrabold text-sm mt-0.5 block">
                {tractor.specs?.warranty?.years || 5} Yrs / {tractor.specs?.warranty?.hours || 5000} Hrs
              </span>
            </div>
          </div>

          {/* Engagement Dock (6 Actions) */}
          <div className="border border-border-light p-5 rounded-2xl space-y-4 bg-white shadow-premium">
            <h4 className="text-xs font-bold text-dark-bg uppercase tracking-wider">Tractor Engagement Services</h4>
            
            {/* Service selector buttons */}
            <div className="grid grid-cols-3 gap-1.5 pb-2 border-b border-slate-100">
              {[
                { id: 'price', label: 'Best Price' },
                { id: 'callback', label: 'Callback' },
                { id: 'test_drive', label: 'Test Drive' },
                { id: 'finance', label: 'Finance' },
                { id: 'insurance', label: 'Insurance' },
                { id: 'brochure', label: 'Brochure' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActionTab(tab.id);
                    setLeadSubmitted(false);
                  }}
                  className={`py-2 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                    actionTab === tab.id
                      ? 'bg-primary-orange text-white'
                      : 'bg-slate-50 text-gray-500 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {leadSubmitted ? (
              <div className="bg-emerald-50 text-emerald-700 text-xs font-bold p-4 rounded-xl text-center">
                {actionTab === 'brochure' 
                  ? 'Brochure generated & downloaded successfully!'
                  : actionTab === 'finance'
                  ? 'Loan application submitted successfully!'
                  : actionTab === 'insurance'
                  ? 'Insurance quotation request submitted!'
                  : 'Enquiry submitted! Our representative will contact you.'}
                <button 
                  onClick={() => setLeadSubmitted(false)}
                  className="mt-2 block w-full text-[10px] font-bold text-emerald-800 hover:underline"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleEngagementSubmit} className="space-y-3">
                {/* Standard Contact Info */}
                <input
                  type="text"
                  placeholder="Your Name"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary-orange font-semibold"
                />
                
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                  />
                </div>

                {/* Conditional Fields based on actionTab */}
                {(actionTab === 'price' || actionTab === 'insurance') && (
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="City"
                      required
                      value={leadCity}
                      onChange={(e) => setLeadCity(e.target.value)}
                      className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      required
                      value={leadState}
                      onChange={(e) => setLeadState(e.target.value)}
                      className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                    />
                  </div>
                )}

                {actionTab === 'callback' && (
                  <div>
                    <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Preferred Time Window</label>
                    <select
                      value={timePref}
                      onChange={(e) => setTimePref(e.target.value)}
                      className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none cursor-pointer font-semibold"
                    >
                      <option value="10:00 AM - 12:00 PM">10:00 AM - 12:00 PM</option>
                      <option value="12:00 PM - 02:00 PM">12:00 PM - 02:00 PM</option>
                      <option value="02:00 PM - 05:00 PM">02:00 PM - 05:00 PM</option>
                      <option value="05:00 PM - 07:00 PM">05:00 PM - 07:00 PM</option>
                    </select>
                  </div>
                )}

                {actionTab === 'test_drive' && (
                  <div>
                    <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Preferred Test Drive Date</label>
                    <input
                      type="date"
                      required
                      value={datePref}
                      onChange={(e) => setDatePref(e.target.value)}
                      className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                    />
                  </div>
                )}

                {actionTab === 'finance' && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Loan Amount (₹)</label>
                        <input
                          type="number"
                          placeholder="e.g. 400000"
                          required
                          value={loanAmt}
                          onChange={(e) => setLoanAmt(e.target.value)}
                          className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                        />
                      </div>
                      <div>
                        <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Down Payment (₹)</label>
                        <input
                          type="number"
                          placeholder="e.g. 100000"
                          required
                          value={downPay}
                          onChange={(e) => setDownPay(e.target.value)}
                          className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Select Bank</label>
                      <select
                        value={bankSelect}
                        onChange={(e) => setBankSelect(e.target.value)}
                        className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none cursor-pointer font-semibold"
                      >
                        <option value="State Bank of India (SBI)">State Bank of India (SBI)</option>
                        <option value="HDFC Bank">HDFC Bank</option>
                        <option value="ICICI Bank">ICICI Bank</option>
                        <option value="Axis Bank">Axis Bank</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">EMI Period preference</label>
                      <select
                        value={emiPref}
                        onChange={(e) => setEmiPref(e.target.value)}
                        className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none cursor-pointer font-semibold"
                      >
                        <option value="3 Years">3 Years Period</option>
                        <option value="5 Years">5 Years Period</option>
                        <option value="7 Years">7 Years Period</option>
                      </select>
                    </div>
                  </div>
                )}

                {actionTab === 'insurance' && (
                  <div>
                    <label className="text-[9px] uppercase font-bold text-gray-400 block mb-1">Estimated Vehicle Value (Optional)</label>
                    <input
                      type="number"
                      placeholder="e.g. 650000"
                      value={vehicleVal}
                      onChange={(e) => setVehicleVal(e.target.value)}
                      className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none font-semibold"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 text-xs rounded-xl shadow cursor-pointer transition-all uppercase tracking-wider"
                >
                  {actionTab === 'price' && 'Get Best Price'}
                  {actionTab === 'callback' && 'Request Callback'}
                  {actionTab === 'test_drive' && 'Book Test Drive'}
                  {actionTab === 'finance' && 'Request Finance'}
                  {actionTab === 'insurance' && 'Request Insurance'}
                  {actionTab === 'brochure' && 'Download brochure'}
                </button>
              </form>
            )}
          </div>

        </div>

      </section>

      {/* 2. Specs and Features Tabs */}
      <section className="bg-white border border-border-light rounded-3xl p-6 md:p-8 shadow-premium">
        
        {/* Tab triggers */}
        <div className="flex space-x-6 border-b border-slate-100 pb-4 mb-6">
          {['Specs', 'Features', 'Pros & Cons', 'Reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`text-sm font-bold pb-2 border-b-2 cursor-pointer transition-all ${
                activeTab === tab ? 'border-primary-orange text-primary-orange' : 'border-transparent text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Specs tab content */}
        {activeTab === 'Specs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
            {/* Engine Section */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl">
              <h4 className="font-bold text-dark-bg border-b pb-2 flex items-center gap-1.5"><FiFileText /> Engine Details</h4>
              <ul className="space-y-2 text-xs text-gray-500">
                <li className="flex justify-between"><span>Horsepower Class:</span> <span className="font-semibold text-dark-bg">{tractor.hp} HP</span></li>
                <li className="flex justify-between"><span>No of Cylinders:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.engine?.cylinders || 'N/A'}</span></li>
                <li className="flex justify-between"><span>Engine Rated RPM:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.engine?.rpm || 'N/A'} RPM</span></li>
                <li className="flex justify-between"><span>Displacement (CC):</span> <span className="font-semibold text-dark-bg">{tractor.specs?.engine?.cc || 'N/A'} CC</span></li>
                <li className="flex justify-between"><span>Cooling Fluid:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.engine?.coolant || 'Liquid cooled'}</span></li>
              </ul>
            </div>

            {/* Transmission Section */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl">
              <h4 className="font-bold text-dark-bg border-b pb-2 flex items-center gap-1.5"><FiFileText /> Transmission Gears</h4>
              <ul className="space-y-2 text-xs text-gray-500">
                <li className="flex justify-between"><span>Clutch Plates:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.transmission?.clutch || 'Dual Clutch'}</span></li>
                <li className="flex justify-between"><span>Gear Box Type:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.transmission?.gearbox || '8 Forward + 2 Reverse'}</span></li>
                <li className="flex justify-between"><span>Max Speed Forward:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.transmission?.forwardSpeed || '30 kmph'}</span></li>
                <li className="flex justify-between"><span>Battery Level:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.transmission?.battery || '12V 88AH'}</span></li>
              </ul>
            </div>

            {/* Hydraulics & Tyres */}
            <div className="space-y-4 bg-slate-50 p-5 rounded-2xl">
              <h4 className="font-bold text-dark-bg border-b pb-2 flex items-center gap-1.5"><FiFileText /> Hydraulics & Wheels</h4>
              <ul className="space-y-2 text-xs text-gray-500">
                <li className="flex justify-between"><span>Lifting Capacity:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.hydraulics?.liftingCapacity || 1500} kg</span></li>
                <li className="flex justify-between"><span>Front Tyres size:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.tyres?.front || '6.00 x 16'}</span></li>
                <li className="flex justify-between"><span>Rear Tyres size:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.tyres?.rear || '13.6 x 28'}</span></li>
                <li className="flex justify-between"><span>Fuel Capacity:</span> <span className="font-semibold text-dark-bg">{tractor.specs?.fuelTank?.capacity || 50} Litres</span></li>
              </ul>
            </div>
          </div>
        )}

        {/* Features tab content */}
        {activeTab === 'Features' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {tractor.features?.map((feat, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-100 p-4 rounded-xl flex items-center space-x-2 text-xs text-dark-bg font-bold">
                <span className="w-2.5 h-2.5 rounded-full bg-primary-orange shrink-0" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        )}

        {/* Pros & Cons tab content */}
        {activeTab === 'Pros & Cons' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
            {/* Pros */}
            <div className="space-y-3 bg-emerald-50/50 border border-emerald-100 p-5 rounded-2xl">
              <h4 className="font-bold text-emerald-800 text-sm">Key Advantages (Pros)</h4>
              <ul className="space-y-2">
                {tractor.pros?.map((pro, idx) => (
                  <li key={idx} className="text-emerald-700 flex items-center gap-1.5">
                    <span className="font-bold">✓</span> <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cons */}
            <div className="space-y-3 bg-red-50/50 border border-red-100 p-5 rounded-2xl">
              <h4 className="font-bold text-red-800 text-sm">Key Limitations (Cons)</h4>
              <ul className="space-y-2">
                {tractor.cons?.map((con, idx) => (
                  <li key={idx} className="text-red-700 flex items-center gap-1.5">
                    <span className="font-bold">✗</span> <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Reviews tab content */}
        {activeTab === 'Reviews' && (
          <div className="space-y-8">
            {/* Submit review section */}
            <div className="bg-slate-50 border border-slate-100 p-6 rounded-2xl space-y-4">
              <h4 className="font-extrabold text-dark-bg text-sm">Write a Customer Review</h4>
              
              {reviewSubmitted ? (
                <div className="bg-emerald-50 text-emerald-700 text-xs font-bold p-4 rounded-xl text-center">
                  Your review has been successfully submitted! It will be reviewed by an administrator before appearing.
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Your Rating</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-amber-500 focus:outline-none"
                      >
                        <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value="4">⭐⭐⭐⭐ (4/5)</option>
                        <option value="3">⭐⭐⭐ (3/5)</option>
                        <option value="2">⭐⭐ (2/5)</option>
                        <option value="1">⭐ (1/5)</option>
                      </select>
                    </div>
                    <div className="flex-grow w-full md:w-auto">
                      <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Image URLs (comma separated, optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. http://image1.jpg, http://image2.jpg"
                        value={reviewImages}
                        onChange={(e) => setReviewImages(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Comments / Review Details</label>
                    <textarea
                      rows="3"
                      required
                      placeholder="Share details of your experience with this tractor model..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-xs focus:outline-none font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="bg-primary-orange hover:bg-hover-orange text-white font-bold py-2.5 px-6 rounded-xl text-xs shadow transition-all cursor-pointer"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>

            {/* Existing Reviews List */}
            <div className="space-y-4">
              <h4 className="font-extrabold text-dark-bg text-sm">Verified Customer Reviews ({reviews.length})</h4>
              
              {reviewsLoading ? (
                <p className="text-xs text-gray-400">Loading reviews...</p>
              ) : reviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {reviews.map((rev) => (
                    <div key={rev._id} className="bg-white border border-slate-100 p-5 rounded-2xl space-y-3 shadow-sm">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-sm text-gray-500 uppercase">
                            {rev.name.charAt(0)}
                          </div>
                          <div>
                            <h5 className="font-bold text-xs text-dark-bg">{rev.name}</h5>
                            <span className="text-[9px] text-gray-400 block">{new Date(rev.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="flex text-amber-500 text-xs font-bold items-center gap-0.5">
                          <FiStar className="fill-amber-500" />
                          <span>{rev.rating}/5</span>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-500 leading-relaxed font-medium">"{rev.comment}"</p>
                      
                      {rev.images && rev.images.length > 0 && (
                        <div className="flex gap-2 overflow-x-auto pt-1">
                          {rev.images.map((imgUrl, i) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img key={i} src={imgUrl} alt="Review attachment" className="w-16 h-12 rounded object-cover border" />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic py-6">No verified customer reviews have been published for this model yet. Be the first to share your experience!</p>
              )}
            </div>
          </div>
        )}

        {/* Brochure Download Action */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3 text-gray-500">
            <FiFileText size={24} className="text-primary-orange" />
            <div>
              <h5 className="font-bold text-xs text-dark-bg">Official Technical Specifications Leaflet</h5>
              <p className="text-[10px]">Download brochure file containing dimensions, warranty claims, and attachments manuals</p>
            </div>
          </div>
          <button
            onClick={handleDownloadBrochure}
            className="flex items-center gap-1 bg-dark-bg hover:bg-black text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer shadow transition-all"
          >
            <FiDownload />
            <span>Brochure</span>
          </button>
        </div>

      </section>

      {/* 3. EMI Calculator initialized with this tractor price */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold text-dark-bg">Estimate Your Monthly Payments</h2>
        <EMICalculator defaultPrincipal={tractor.minPrice} />
      </section>

      {/* 4. Related tractors */}
      {related.length > 0 && (
        <section className="space-y-6">
          <h2 className="text-2xl font-extrabold text-dark-bg">Related Tractor Models</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {related.map((t) => (
              <TractorCard key={t._id} tractor={t} />
            ))}
          </div>
        </section>
      )}

    </div>
  );
};

export default TractorDetailPage;
