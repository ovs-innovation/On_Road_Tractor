'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FiSearch, FiBriefcase, FiCpu, FiShield, FiTrendingUp, FiArrowRight } from 'react-icons/fi';
import api from '../utils/api';
import TractorCard from '../components/TractorCard';
import EMICalculator from '../components/EMICalculator';

export default function Home() {
  const router = useRouter();
  
  // Data loading states
  const [brands, setBrands] = useState([]);
  const [tractors, setTractors] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search form states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedPrice, setSelectedPrice] = useState('');

  // Active category tab for tractors section
  const [activeTab, setActiveTab] = useState('Popular');

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const brandsRes = await api.get('/brands?featured=true');
        const tractorsRes = await api.get('/tractors?limit=8');
        const blogsRes = await api.get('/blogs?featured=true');
        
        setBrands(brandsRes.data);
        setTractors(tractorsRes.data.tractors || []);
        setBlogs(blogsRes.data);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (selectedBrand) params.append('brand', selectedBrand);
    if (selectedPrice) params.append('maxPrice', selectedPrice);
    
    router.push(`/tractors?${params.toString()}`);
  };

  // Filter tractors based on active tab
  const filteredTractors = tractors.filter((t) => t.category === activeTab);

  return (
    <div className="space-y-20 pb-20">
      
      {/* 1. Hero Banner and Integrated Search Widget */}
      <section 
        className="relative text-white py-24 md:py-32 px-4 overflow-hidden"
        style={{ 
          backgroundImage: "linear-gradient(rgba(17, 24, 39, 0.75), rgba(17, 24, 39, 0.85)), url('/images/hero_bg.png')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary-orange/5 via-transparent to-transparent opacity-40" />
        
        <div className="relative max-w-7xl mx-auto text-center space-y-8 z-10">
          <span className="bg-primary-orange/20 border border-primary-orange/40 text-primary-orange font-bold text-xs px-4 py-2 rounded-full tracking-wider uppercase">
            🚀 Direct on-road prices & easy approvals
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            Find Your Perfect Tractor at <span className="text-primary-orange">On Road Price</span>
          </h1>
          <p className="text-gray-300 text-base md:text-lg max-w-2xl mx-auto">
            Compare premium brands, search closest authorized dealers, calculate monthly EMIs, and secure financing in minutes.
          </p>

          {/* Glassmorphic Search Widget */}
          <form
            onSubmit={handleSearchSubmit}
            className="glass-dark border border-gray-800 p-4 md:p-6 rounded-[2.5rem] max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-4 shadow-2xl items-center"
          >
            {/* Keyword Input */}
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"><FiSearch size={18} /></span>
              <input
                type="text"
                placeholder="Search model or specs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-gray-800/80 border border-gray-700 text-white rounded-2xl pl-12 pr-4 py-3.5 text-sm focus:outline-none focus:border-primary-orange focus:bg-gray-800 transition-all"
              />
            </div>

            {/* Brand select */}
            <div>
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="w-full bg-gray-800/80 border border-gray-700 text-white rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-primary-orange focus:bg-gray-800 transition-all appearance-none cursor-pointer"
              >
                <option value="">Select Brand</option>
                {brands.map((b) => (
                  <option key={b._id} value={b.slug}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Budget select */}
            <div>
              <select
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(e.target.value)}
                className="w-full bg-gray-800/80 border border-gray-700 text-white rounded-2xl px-4 py-3.5 text-sm focus:outline-none focus:border-primary-orange focus:bg-gray-800 transition-all appearance-none cursor-pointer"
              >
                <option value="">Max Budget</option>
                <option value="400000">Under ₹ 4 Lakh</option>
                <option value="600000">Under ₹ 6 Lakh</option>
                <option value="800000">Under ₹ 8 Lakh</option>
                <option value="1000000">Under ₹ 10 Lakh</option>
                <option value="1500000">Under ₹ 15 Lakh</option>
              </select>
            </div>

            {/* CTA Trigger */}
            <button
              type="submit"
              className="bg-primary-orange hover:bg-hover-orange text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg cursor-pointer transition-colors flex items-center justify-center space-x-2 text-sm"
            >
              <FiSearch />
              <span>Search Tractors</span>
            </button>
          </form>

        </div>
      </section>

      {/* 2. Featured Brand Logo Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end border-b border-border-light pb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-dark-bg">Popular Tractor Brands</h2>
            <p className="text-gray-500 text-sm mt-1">Explore inventory by agricultural manufacturers</p>
          </div>
          <Link href="/tractors" className="text-primary-orange font-bold text-sm flex items-center gap-1 hover:underline">
            View All Brands <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="bg-white border border-border-light h-32 rounded-3xl animate-pulse" />
              ))
            : brands.map((brand) => (
                <Link
                  key={brand._id}
                  href={`/tractors?brand=${brand.slug}`}
                  className="bg-white border border-border-light rounded-3xl p-6 flex flex-col items-center justify-center text-center shadow-premium shadow-premium-hover"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={brand.logo} alt={brand.name} className="h-12 w-auto object-contain mb-3" />
                  <span className="font-extrabold text-sm text-dark-bg">{brand.name}</span>
                </Link>
              ))}
        </div>
      </section>

      {/* 3. Catalog Tabs Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-dark-bg">Featured Tractor Catalog</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">Filter models based on utility, performance index, or alternative fuel architectures</p>
        </div>

        {/* Tab triggers */}
        <div className="flex justify-center border-b border-border-light">
          <div className="flex space-x-8 overflow-x-auto no-scrollbar pb-px">
            {['Popular', 'Electric', 'Mini', 'Upcoming', 'Latest Launches'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 text-sm font-bold border-b-2 tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'border-primary-orange text-primary-orange'
                    : 'border-transparent text-gray-500 hover:text-dark-bg'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab display */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {loading ? (
            Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="bg-white border border-border-light h-80 rounded-3xl animate-pulse" />
            ))
          ) : filteredTractors.length > 0 ? (
            filteredTractors.map((tractor) => (
              <TractorCard key={tractor._id} tractor={tractor} />
            ))
          ) : (
            <div className="col-span-full py-16 text-center text-gray-400 font-medium">
              No tractors currently loaded in this category.
            </div>
          )}
        </div>
      </section>

      {/* 4. Value Propositions Section */}
      <section className="bg-dark-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="flex items-start gap-4">
            <div className="bg-primary-orange/20 border border-primary-orange/30 p-4 rounded-2xl text-primary-orange shrink-0">
              <FiCpu size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Unbiased Side-by-Side Comparisons</h3>
              <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                Compare up to 4 tractors based on raw PTO power, lift hydraulics parameters, gearbox speeds, fuel tanks, and warranties.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-primary-orange/20 border border-primary-orange/30 p-4 rounded-2xl text-primary-orange shrink-0">
              <FiBriefcase size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Verified Dealership Networks</h3>
              <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                Connect directly with authorized showrooms to request final quotes, test drive appointments, or service warranties.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="bg-primary-orange/20 border border-primary-orange/30 p-4 rounded-2xl text-primary-orange shrink-0">
              <FiShield size={24} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Integrated Financial Suite</h3>
              <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                Calculate amortizations, compare bank rates, and submit unified loan applications for instant approvals.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EMI Calculator Panel */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-dark-bg">Calculate Your Monthly EMI</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto">Select principal amount, bank interest rates, and loan terms to view your estimated amortizations</p>
        </div>
        <EMICalculator />
      </section>

      {/* 6. Editorial Blogs & News */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex justify-between items-end border-b border-border-light pb-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-dark-bg">Latest Launch & Industry Updates</h2>
            <p className="text-gray-500 text-sm mt-1">Written by agricultural analysts and tractor machinery engineers</p>
          </div>
          <Link href="/blogs" className="text-primary-orange font-bold text-sm flex items-center gap-1 hover:underline">
            Read All Articles <FiArrowRight />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {loading
            ? Array.from({ length: 2 }).map((_, idx) => (
                <div key={idx} className="bg-white border border-border-light h-64 rounded-3xl animate-pulse" />
              ))
            : blogs.map((blog) => (
                <div
                  key={blog._id}
                  className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium shadow-premium-hover flex flex-col md:flex-row h-full"
                >
                  <div className="md:w-1/3 aspect-video md:aspect-auto overflow-hidden bg-slate-100 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={blog.featuredImage} alt={blog.title} className="h-full w-full object-cover" />
                  </div>
                  <div className="p-6 flex flex-col justify-between flex-grow">
                    <div className="space-y-2">
                      <span className="text-[10px] font-bold tracking-wider text-primary-orange uppercase bg-primary-orange/10 px-2.5 py-1 rounded-full">
                        {blog.category}
                      </span>
                      <Link href={`/blogs/${blog.slug}`}>
                        <h3 className="font-extrabold text-base text-dark-bg hover:text-primary-orange transition-colors line-clamp-2 mt-2">
                          {blog.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-gray-400 line-clamp-2">{blog.content}</p>
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-semibold pt-4 border-t border-slate-100 mt-4">
                      <span>By {blog.author}</span>
                      <span>{blog.readTime}</span>
                    </div>
                  </div>
                </div>
              ))}
        </div>
      </section>

      {/* 7. FAQ Summary Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-2xl md:text-3xl font-extrabold text-dark-bg text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div className="bg-white border border-border-light p-6 rounded-2xl">
            <h4 className="font-bold text-sm text-dark-bg">How do I find the local on-road price of a tractor?</h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Tractor prices shown online represent approximate Ex-showroom costs. Exact on-road pricing comprises regional road taxes (RTO), insurance premiums, and specific dealer handling charges. Enter your location in our Dealer Locator page or submit an inquiry on a model page to receive an exact quotation.
            </p>
          </div>
          <div className="bg-white border border-border-light p-6 rounded-2xl">
            <h4 className="font-bold text-sm text-dark-bg">What documents are required to apply for a tractor loan?</h4>
            <p className="text-xs text-gray-500 mt-2 leading-relaxed">
              Standard applications require land ownership records (7/12 extract or registry files), bank statements (past 6 months), KYC identity proofs (Aadhar card, PAN card), and basic address proofs. Apply online via our Finance page to have our partners guide you.
            </p>
          </div>
        </div>
      </section>

    </div>
  );
}
