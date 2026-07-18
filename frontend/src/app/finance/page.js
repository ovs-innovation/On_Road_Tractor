'use client';

import React from 'react';
import { FiDollarSign, FiPercent, FiClock, FiFileText } from 'react-icons/fi';
import EMICalculator from '../../components/EMICalculator';

const FinancePage = () => {
  const bankPartners = [
    { name: 'State Bank of India (SBI)', rate: '8.40% - 10.50%', processingFee: '0.5%', maxTenure: '7 Years' },
    { name: 'HDFC Bank', rate: '8.99% - 12.00%', processingFee: '1.0%', maxTenure: '6 Years' },
    { name: 'ICICI Bank', rate: '9.25% - 11.50%', processingFee: '0.75%', maxTenure: '5 Years' },
    { name: 'Axis Bank', rate: '9.50% - 12.50%', processingFee: '1.2%', maxTenure: '5 Years' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      
      {/* Page Header */}
      <div className="border-b border-border-light pb-4">
        <h1 className="text-3xl font-extrabold text-dark-bg">Tractor Finance & Loans</h1>
        <p className="text-gray-500 text-sm mt-1">Get flexible financing rates, quick approvals, and subsidy guidance</p>
      </div>

      {/* Financial Partnership Matrices */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-dark-bg">Indicative Bank Interest Rates (2026)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {bankPartners.map((bank, idx) => (
            <div key={idx} className="bg-white border border-border-light rounded-3xl p-6 shadow-premium space-y-4 text-xs text-gray-500">
              <h3 className="font-extrabold text-sm text-dark-bg">{bank.name}</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Interest rate:</span>
                  <span className="font-bold text-primary-orange">{bank.rate}</span>
                </div>
                <div className="flex justify-between">
                  <span>Processing Fee:</span>
                  <span className="font-bold text-dark-bg">{bank.processingFee}</span>
                </div>
                <div className="flex justify-between">
                  <span>Max Tenure:</span>
                  <span className="font-bold text-dark-bg">{bank.maxTenure}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Loan EMI Calculator panel */}
      <section className="space-y-6">
        <h2 className="text-xl font-bold text-dark-bg">Configure Your Amortization</h2>
        <EMICalculator />
      </section>

      {/* Subsidy Info */}
      <section className="bg-dark-bg text-white rounded-3xl p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <div className="bg-primary-orange/20 border border-primary-orange/30 w-10 h-10 rounded-xl flex items-center justify-center text-primary-orange">
            <FiPercent />
          </div>
          <h4 className="font-bold text-sm">Government Subsidies</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Apply for NABARD subsidies or state-specific agriculture support mechanisms that provide up to 30%-50% rebate on select implement series.
          </p>
        </div>

        <div className="space-y-2">
          <div className="bg-primary-orange/20 border border-primary-orange/30 w-10 h-10 rounded-xl flex items-center justify-center text-primary-orange">
            <FiClock />
          </div>
          <h4 className="font-bold text-sm">Instant Disbursals</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Submit KYC and land documents online to obtain digital loan approval mandates within 48 working hours from partnering bank modules.
          </p>
        </div>

        <div className="space-y-2">
          <div className="bg-primary-orange/20 border border-primary-orange/30 w-10 h-10 rounded-xl flex items-center justify-center text-primary-orange">
            <FiFileText />
          </div>
          <h4 className="font-bold text-sm">Simple Paperwork</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            Minimize visit iterations. Upload registration files, bank statements, and land registries directly to our secure client vault.
          </p>
        </div>
      </section>

    </div>
  );
};

export default FinancePage;
