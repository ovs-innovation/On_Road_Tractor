'use client';

import React, { useState, useEffect } from 'react';
import { FiDollarSign, FiCalendar, FiPercent } from 'react-icons/fi';
import api from '../utils/api';

const EMICalculator = ({ defaultPrincipal = 500000 }) => {
  const [principal, setPrincipal] = useState(defaultPrincipal);
  const [rate, setRate] = useState(9.5);
  const [tenure, setTenure] = useState(5); // in years
  
  const [monthlyEMI, setMonthlyEMI] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);
  
  // Enquiry form state
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const P = principal;
    const r = rate / 12 / 100;
    const n = tenure * 12;

    if (r === 0) {
      setMonthlyEMI(P / n);
      setTotalAmount(P);
      setTotalInterest(0);
    } else {
      const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      const interest = total - P;

      setMonthlyEMI(emi);
      setTotalAmount(total);
      setTotalInterest(interest);
    }
  }, [principal, rate, tenure]);

  const handleSubmitEnquiry = async (e) => {
    e.preventDefault();
    try {
      await api.post('/enquiries', {
        name,
        email,
        phone,
        type: 'finance',
        query: `Finance enquiry details: Loan Amount: ₹${principal}, Interest Rate: ${rate}%, Tenure: ${tenure} years. Computed Monthly EMI: ₹${Math.round(monthlyEMI)}`,
      });
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
    } catch (err) {
      console.error(err);
      alert('Error submitting finance inquiry.');
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-border-light shadow-premium p-6 md:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
      
      {/* Sliders Input Block */}
      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <FiDollarSign /> Loan Amount (Principal)
            </span>
            <span className="text-lg font-extrabold text-primary-orange">
              ₹ {(principal / 100000).toFixed(2)} Lakh
            </span>
          </div>
          <input
            type="range"
            min="100000"
            max="250000"
            step="10000"
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-orange"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>₹ 1 Lakh</span>
            <span>₹ 25 Lakh</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <FiPercent /> Annual Interest Rate
            </span>
            <span className="text-lg font-extrabold text-primary-orange">
              {rate}%
            </span>
          </div>
          <input
            type="range"
            min="5"
            max="20"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-orange"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>5 %</span>
            <span>20 %</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
              <FiCalendar /> Tenure (Years)
            </span>
            <span className="text-lg font-extrabold text-primary-orange">
              {tenure} Years
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="7"
            step="1"
            value={tenure}
            onChange={(e) => setTenure(Number(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-orange"
          />
          <div className="flex justify-between text-xs text-gray-400 mt-1">
            <span>1 Year</span>
            <span>7 Years</span>
          </div>
        </div>
      </div>

      {/* Calculations Results & Lead Form */}
      <div className="bg-slate-50 rounded-2xl p-6 border border-border-light flex flex-col justify-between">
        
        {/* Calculations Dashboard */}
        <div className="grid grid-cols-3 gap-4 text-center border-b border-border-light pb-6">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Monthly EMI</span>
            <p className="text-xl font-extrabold text-primary-orange mt-1">
              ₹ {Math.round(monthlyEMI).toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Total Interest</span>
            <p className="text-base font-bold text-dark-bg mt-1">
              ₹ {Math.round(totalInterest).toLocaleString('en-IN')}
            </p>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">Total Payable</span>
            <p className="text-base font-bold text-dark-bg mt-1">
              ₹ {Math.round(totalAmount).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* Lead Capture Form */}
        <form onSubmit={handleSubmitEnquiry} className="mt-6 space-y-4">
          <h4 className="text-sm font-bold text-dark-bg">Get Direct Finance Assistance / Loan Approvals</h4>
          
          {submitted ? (
            <div className="p-4 bg-emerald-50 text-emerald-700 text-xs font-semibold rounded-xl text-center border border-emerald-200">
              Loan enquiry submitted successfully! Our financial partner will contact you shortly.
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="bg-white border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
              </div>
              <input
                type="email"
                placeholder="Email Address"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-border-light rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
              />
              <button
                type="submit"
                className="w-full bg-primary-orange hover:bg-hover-orange text-white font-bold py-3 text-xs rounded-xl shadow-md cursor-pointer transition-colors"
              >
                Apply for Loan
              </button>
            </>
          )}
        </form>

      </div>

    </div>
  );
};

export default EMICalculator;
