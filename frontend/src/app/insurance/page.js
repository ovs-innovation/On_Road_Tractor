'use client';

import React, { useState } from 'react';
import { FiShield, FiPercent, FiCheckCircle } from 'react-icons/fi';
import api from '../../utils/api';

const InsurancePage = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [model, setModel] = useState('');
  const [coverage, setCoverage] = useState('comprehensive');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmitInquiry = async (e) => {
    e.preventDefault();
    try {
      await api.post('/enquiries', {
        name,
        email,
        phone,
        type: 'insurance',
        query: `Insurance quote request for model: ${model}. Requested Coverage type: ${coverage}`,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setModel('');
    } catch (err) {
      console.error(err);
      alert('Error submitting insurance quote request.');
    }
  };

  const keyBenefits = [
    { title: 'Zero Depreciation Cover', desc: 'Get full claim payouts on plastic, rubber, and glass parts without depreciation cuts.' },
    { title: 'Cashless Showroom Repairs', desc: 'Fix your tractor at any of our 500+ authorized cashless workshop networks.' },
    { title: 'Third-Party Liability Cover', desc: 'Secure complete protection against legal claims for bodily injuries or property damage.' },
    { title: 'Natural Calamities Protection', desc: 'Ensure recovery payouts against floods, lightning strikes, earthquakes, and windstorms.' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Page Header */}
      <div className="border-b border-border-light pb-4">
        <h1 className="text-3xl font-extrabold text-dark-bg flex items-center gap-2">
          <FiShield className="text-primary-orange" />
          Tractor Insurance Solutions
        </h1>
        <p className="text-gray-500 text-sm mt-1">Protect your farm investments with premium insurance coverages and quick claims settlement</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Coverage details */}
        <div className="lg:col-span-7 space-y-6">
          <h2 className="text-xl font-bold text-dark-bg">Why Secure Tractor Insurance?</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Agricultural environments subject heavy machinery to risk. Ground collisions, rollover slips, or electrical wiring damage can stop operations. Our comprehensive cover plans offset financial losses, ensuring quick repairs at authorized workshops.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {keyBenefits.map((benefit, idx) => (
              <div key={idx} className="bg-white border border-border-light rounded-2xl p-5 space-y-2">
                <h4 className="font-bold text-dark-bg flex items-center gap-2 text-sm">
                  <FiCheckCircle className="text-emerald-500 shrink-0" />
                  {benefit.title}
                </h4>
                <p className="text-xs text-gray-500 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Lead Capture Form */}
        <div className="lg:col-span-5 bg-white border border-border-light p-6 md:p-8 rounded-3xl shadow-premium">
          <h3 className="font-extrabold text-lg text-dark-bg mb-2">Request Insurance Quotation</h3>
          <p className="text-xs text-gray-400 mb-6">Enter vehicle model and details to obtain competitive premium lists.</p>

          {submitted ? (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold p-4 rounded-xl text-center text-xs">
              Insurance quote inquiry submitted successfully! Our expert will call you with comparative policy premiums.
            </div>
          ) : (
            <form onSubmit={handleSubmitInquiry} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Your Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Email ID</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Tractor Model & Year</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Swaraj 744 XT (2025)"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Coverage Scope</label>
                <select
                  value={coverage}
                  onChange={(e) => setCoverage(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none cursor-pointer"
                >
                  <option value="comprehensive">Comprehensive Package (Recommended)</option>
                  <option value="third_party">Third Party Liability Only</option>
                  <option value="theft_damage">Theft & Fire Damage Cover</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 text-xs rounded-xl shadow transition-colors cursor-pointer"
              >
                Get Insurance Premium Quotes
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
};

export default InsurancePage;
