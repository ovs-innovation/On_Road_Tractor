'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FiFacebook, FiInstagram, FiYoutube, FiTwitter, FiSend } from 'react-icons/fi';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-dark-bg text-gray-300 border-t border-gray-800">
      
      {/* Top Newsletter CTA Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-b border-gray-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold text-white">Subscribe to our newsletter</h3>
          <p className="text-sm text-gray-400 mt-1">Get instant updates on latest launch news, subsidies, and financing offers.</p>
        </div>
        <form onSubmit={handleSubscribe} className="flex w-full md:w-auto max-w-md gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="bg-gray-800 border border-gray-700 text-white rounded-full px-5 py-3 text-sm focus:outline-none focus:border-primary-orange w-full"
          />
          <button
            type="submit"
            className="bg-primary-orange hover:bg-hover-orange text-white rounded-full px-6 py-3 flex items-center justify-center cursor-pointer transition-colors shadow-md shrink-0"
          >
            {subscribed ? 'Subscribed!' : <FiSend size={18} />}
          </button>
        </form>
      </div>

      {/* Main Sitemaps Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
        
        {/* Brand Information */}
        <div className="space-y-6">
          <div className="relative flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.png"
              alt="ON ROAD TRACTOR"
              className="h-[75px] w-auto object-contain"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <span className="hidden font-extrabold text-xl tracking-tight text-primary-orange">
              ON ROAD<span className="text-white"> TRACTOR</span>
            </span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Indias premium tractor marketplace. Discover exact on-road prices, reviews, comparisons, dealer addresses, and apply for simple loans and insurances.
          </p>
          <div className="flex items-center space-x-4">
            <a href="#" className="p-2.5 bg-gray-800 rounded-full hover:bg-primary-orange hover:text-white transition-all"><FiFacebook size={18} /></a>
            <a href="#" className="p-2.5 bg-gray-800 rounded-full hover:bg-primary-orange hover:text-white transition-all"><FiInstagram size={18} /></a>
            <a href="#" className="p-2.5 bg-gray-800 rounded-full hover:bg-primary-orange hover:text-white transition-all"><FiYoutube size={18} /></a>
            <a href="#" className="p-2.5 bg-gray-800 rounded-full hover:bg-primary-orange hover:text-white transition-all"><FiTwitter size={18} /></a>
          </div>
        </div>

        {/* Quick Links Column */}
        <div>
          <h4 className="text-white font-bold text-base mb-6 tracking-wide">Quick Navigation</h4>
          <ul className="space-y-4 text-sm">
            <li><Link href="/tractors" className="hover:text-primary-orange transition-colors">All Tractors</Link></li>
            <li><Link href="/dealers" className="hover:text-primary-orange transition-colors">Dealer Locator</Link></li>
            <li><Link href="/compare" className="hover:text-primary-orange transition-colors">Compare Tractors</Link></li>
            <li><Link href="/finance" className="hover:text-primary-orange transition-colors">Tractor Finance / EMI</Link></li>
            <li><Link href="/insurance" className="hover:text-primary-orange transition-colors">Tractor Insurance</Link></li>
          </ul>
        </div>

        {/* Categories Column */}
        <div>
          <h4 className="text-white font-bold text-base mb-6 tracking-wide">Tractor Classes</h4>
          <ul className="space-y-4 text-sm">
            <li><Link href="/tractors?category=Popular" className="hover:text-primary-orange transition-colors">Popular Tractors</Link></li>
            <li><Link href="/tractors?category=Electric" className="hover:text-primary-orange transition-colors">Electric Tractors</Link></li>
            <li><Link href="/tractors?category=Mini" className="hover:text-primary-orange transition-colors">Mini / Compact Tractors</Link></li>
            <li><Link href="/tractors?category=Upcoming" className="hover:text-primary-orange transition-colors">Upcoming Models</Link></li>
            <li><Link href="/tractors?category=Latest Launches" className="hover:text-primary-orange transition-colors">Latest Launches</Link></li>
          </ul>
        </div>

        {/* Support & Legal Column */}
        <div>
          <h4 className="text-white font-bold text-base mb-6 tracking-wide">Legal & Help</h4>
          <ul className="space-y-4 text-sm">
            <li><Link href="/contact" className="hover:text-primary-orange transition-colors">Contact Support</Link></li>
            <li><Link href="/faq" className="hover:text-primary-orange transition-colors">FAQs</Link></li>
            <li><Link href="/careers" className="hover:text-primary-orange transition-colors">Careers</Link></li>
            <li><Link href="/privacy-policy" className="hover:text-primary-orange transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms" className="hover:text-primary-orange transition-colors">Terms & Conditions</Link></li>
          </ul>
        </div>

      </div>

      {/* Disclaimer and Copyright Bottom Bar */}
      <div className="bg-black/40 py-8 border-t border-gray-900 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <p className="leading-relaxed max-w-5xl mx-auto text-center">
            Disclaimer: On Road Tractor is an independent digital marketplace. Prices, images, parameters, colors, and features shown on this website are indicative. Actual on-road parameters depend on showroom dealership margins, registration fees, insurance policies, and regional road taxes. Check with official authorized dealer outlets before committing to a purchase.
          </p>
          <div className="pt-6 border-t border-gray-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-center sm:text-left">
              &copy; {new Date().getFullYear()} On Road Tractor. All Rights Reserved.
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-3 gap-y-1">
              <Link href="/privacy-policy" className="hover:text-gray-300 transition-colors">
                Privacy
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <Link href="/terms" className="hover:text-gray-300 transition-colors">
                Terms
              </Link>
              <span className="text-gray-700" aria-hidden="true">|</span>
              <span>
                Developed by{' '}
                <span className="font-semibold text-primary-orange">VastoraTech</span>
              </span>
            </div>
          </div>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
