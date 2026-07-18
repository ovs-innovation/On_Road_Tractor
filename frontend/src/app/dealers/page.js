'use client';

import React, { useState, useEffect } from 'react';
import { FiMapPin, FiPhone, FiClock, FiStar, FiBookmark, FiCompass } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

const DealerLocatorPage = () => {
  const { user, toggleSaveDealerApi } = useAuth();
  
  // Locations filters state
  const [locations, setLocations] = useState({ states: [], cities: [] });
  const [selectedState, setSelectedState] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  // Dealers data state
  const [dealers, setDealers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Dealer Inquiry Form
  const [activeDealerInquiry, setActiveDealerInquiry] = useState(null);
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqSubmitted, setInqSubmitted] = useState(false);

  // Load States and Cities Lists
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const { data } = await api.get('/dealers/locations');
        setLocations(data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchLocations();
  }, []);

  // Fetch Dealers
  useEffect(() => {
    const fetchDealers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedState) params.append('state', selectedState);
        if (selectedCity) params.append('city', selectedCity);
        const { data } = await api.get(`/dealers?${params.toString()}`);
        setDealers(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDealers();
  }, [selectedState, selectedCity]);

  const handleSaveDealer = async (dealerId) => {
    if (!user) {
      alert('Please login to save dealers!');
      return;
    }
    const success = await toggleSaveDealerApi(dealerId);
    if (success) {
      alert('Dealer status updated!');
    }
  };

  const handleDealerInquirySubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/enquiries', {
        name: inqName,
        email: inqEmail,
        phone: inqPhone,
        dealer: activeDealerInquiry._id,
        type: 'dealer',
        query: `Customer is requesting dealership contact for: ${activeDealerInquiry.name} in ${activeDealerInquiry.city}, ${activeDealerInquiry.state}`,
      });
      setInqSubmitted(true);
      setInqName('');
      setInqPhone('');
      setInqEmail('');
      setTimeout(() => {
        setInqSubmitted(false);
        setActiveDealerInquiry(null);
      }, 3000);
    } catch (err) {
      console.error(err);
      alert('Error submitting enquiry.');
    }
  };

  const isSaved = (dealerId) => {
    return user?.savedDealers?.some((id) => (typeof id === 'string' ? id === dealerId : id._id === dealerId));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-border-light pb-6 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-dark-bg">Authorized Tractor Dealers</h1>
          <p className="text-gray-500 text-sm mt-1">Locate verified tractor showrooms closest to your agricultural acreage</p>
        </div>

        {/* Dropdowns Filters */}
        <div className="flex items-center gap-3">
          <select
            value={selectedState}
            onChange={(e) => {
              setSelectedState(e.target.value);
              setSelectedCity(''); // Reset city when state changes
            }}
            className="bg-white border border-border-light text-dark-bg text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-primary-orange cursor-pointer font-semibold"
          >
            <option value="">Choose State</option>
            {locations.states.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-white border border-border-light text-dark-bg text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-primary-orange cursor-pointer font-semibold"
          >
            <option value="">Choose City</option>
            {locations.cities.map((ct) => (
              <option key={ct} value={ct}>{ct}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        
        /* Grid loading skeletons */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="bg-white border border-border-light h-64 rounded-3xl animate-pulse" />
          ))}
        </div>

      ) : dealers.length === 0 ? (
        
        <div className="bg-white border border-border-light rounded-3xl p-16 text-center max-w-xl mx-auto space-y-4">
          <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-gray-400">
            <FiMapPin size={24} />
          </div>
          <h3 className="font-bold text-dark-bg">No Dealers Found</h3>
          <p className="text-xs text-gray-500">No authorized tractor dealers listed for the chosen region yet. Try selecting a broader search area.</p>
        </div>

      ) : (

        /* Dealers cards listing grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {dealers.map((dealer) => (
            <div key={dealer._id} className="bg-white rounded-3xl border border-border-light p-6 shadow-premium shadow-premium-hover flex flex-col justify-between space-y-6">
              
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-extrabold text-base text-dark-bg">{dealer.name}</h3>
                    <span className="text-[10px] text-primary-orange font-bold uppercase tracking-wider">{dealer.city}, {dealer.state}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleSaveDealer(dealer._id)}
                      className={`p-2 rounded-full border transition-all cursor-pointer ${
                        isSaved(dealer._id)
                          ? 'bg-primary-orange text-white border-primary-orange'
                          : 'bg-white border-border-light text-gray-400 hover:text-primary-orange'
                      }`}
                    >
                      <FiBookmark size={14} />
                    </button>
                    <div className="flex items-center gap-0.5 text-amber-500 text-xs font-bold bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100">
                      <FiStar className="fill-amber-500" />
                      <span>{dealer.rating || '4.8'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-xs text-gray-500">
                  <p className="flex items-start gap-2">
                    <FiMapPin className="text-primary-orange shrink-0 mt-0.5" />
                    <span>{dealer.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <FiClock className="text-primary-orange" />
                    <span>{dealer.workingHours}</span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
                <div className="flex gap-2">
                  <a
                    href={`tel:${dealer.phone}`}
                    className="flex-1 bg-slate-50 border border-border-light hover:bg-slate-100 text-dark-bg text-center font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <FiPhone /> Call Now
                  </a>
                  {dealer.whatsapp && (
                    <a
                      href={`https://wa.me/${dealer.whatsapp.replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-600 border border-emerald-100 p-2.5 rounded-xl flex items-center justify-center"
                    >
                      <FaWhatsapp size={18} />
                    </a>
                  )}
                </div>

                <button
                  onClick={() => setActiveDealerInquiry(dealer)}
                  className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-2.5 rounded-xl text-xs cursor-pointer text-center"
                >
                  Contact Dealer
                </button>
              </div>

            </div>
          ))}
        </div>

      )}

      {/* Contact Dealer Modal popups */}
      {activeDealerInquiry && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleDealerInquirySubmit}
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full border border-border-light space-y-4 relative shadow-2xl animate-fade-in"
          >
            <button
              type="button"
              onClick={() => setActiveDealerInquiry(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-dark-bg"
            >
              <FiX size={20} />
            </button>

            <h3 className="font-extrabold text-lg text-dark-bg">Contact {activeDealerInquiry.name}</h3>
            <p className="text-xs text-gray-500">Provide details to have this showroom call you with on-road rates.</p>

            {inqSubmitted ? (
              <div className="bg-emerald-50 text-emerald-700 text-xs font-bold p-4 rounded-xl text-center">
                Contact details sent successfully! Showroom will reach out.
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Your Name"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    required
                    value={inqPhone}
                    onChange={(e) => setInqPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                  <input
                    type="email"
                    placeholder="Email Address"
                    required
                    value={inqEmail}
                    onChange={(e) => setInqEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 text-xs rounded-xl shadow cursor-pointer transition-colors"
                >
                  Send Inquiry Details
                </button>
              </>
            )}
          </form>
        </div>
      )}

    </div>
  );
};

export default DealerLocatorPage;
