'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { FiSliders, FiX, FiSearch } from 'react-icons/fi';
import api from '../../utils/api';
import TractorCard from '../../components/TractorCard';
import { GridSkeleton } from '../../components/Skeleton';

// Separate content into a sub-component to safely use useSearchParams in Next.js App Router
function TractorsListContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Filters State
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [brandFilter, setBrandFilter] = useState(searchParams.get('brand') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minHp, setMinHp] = useState(searchParams.get('minHp') || '');
  const [maxHp, setMaxHp] = useState(searchParams.get('maxHp') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);

  // Data State
  const [tractors, setTractors] = useState([]);
  const [brands, setBrands] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Fetch Brands List for Sidebar Filter
  useEffect(() => {
    const loadBrands = async () => {
      try {
        const { data } = await api.get('/brands');
        setBrands(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadBrands();
  }, []);

  // Fetch Tractors based on filters
  useEffect(() => {
    const fetchTractorsData = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (brandFilter) params.append('brand', brandFilter);
        if (categoryFilter) params.append('category', categoryFilter);
        if (minPrice) params.append('minPrice', minPrice);
        if (maxPrice) params.append('maxPrice', maxPrice);
        if (minHp) params.append('minHp', minHp);
        if (maxHp) params.append('maxHp', maxHp);
        if (sort) params.append('sort', sort);
        params.append('page', page.toString());
        params.append('limit', '9');

        const { data } = await api.get(`/tractors?${params.toString()}`);
        setTractors(data.tractors || []);
        setTotalPages(data.pages || 1);
        setTotalCount(data.total || 0);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTractorsData();
  }, [searchTerm, brandFilter, categoryFilter, minPrice, maxPrice, minHp, maxHp, sort, page]);

  // Sync state variables with URL params when URL changes
  useEffect(() => {
    setSearchTerm(searchParams.get('search') || '');
    setBrandFilter(searchParams.get('brand') || '');
    setCategoryFilter(searchParams.get('category') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setMinHp(searchParams.get('minHp') || '');
    setMaxHp(searchParams.get('maxHp') || '');
    setSort(searchParams.get('sort') || 'newest');
    setPage(Number(searchParams.get('page')) || 1);
  }, [searchParams]);

  // Push URL Updates
  const updateUrlParams = (newParamsObj) => {
    const current = new URLSearchParams(searchParams.toString());
    
    Object.entries(newParamsObj).forEach(([key, val]) => {
      if (val === null || val === undefined || val === '') {
        current.delete(key);
      } else {
        current.set(key, val.toString());
      }
    });
    
    router.push(`/tractors?${current.toString()}`);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setBrandFilter('');
    setCategoryFilter('');
    setMinPrice('');
    setMaxPrice('');
    setMinHp('');
    setMaxHp('');
    setSort('newest');
    setPage(1);
    router.push('/tractors');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      
      {/* Top Banner Context */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-dark-bg">Explore All Tractors</h1>
          <p className="text-gray-500 text-sm mt-1">{totalCount} models available at direct on-road prices</p>
        </div>

        {/* Global Catalog Controls */}
        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => updateUrlParams({ sort: e.target.value, page: 1 })}
            className="bg-white border border-border-light text-dark-bg text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:border-primary-orange cursor-pointer"
          >
            <option value="newest">Latest Launches</option>
            <option value="priceAsc">Price: Low to High</option>
            <option value="priceDesc">Price: High to Low</option>
            <option value="hpAsc">Power: Low to High</option>
            <option value="hpDesc">Power: High to Low</option>
            <option value="rating">User Rating</option>
          </select>

          <button
            onClick={() => setShowMobileFilters(true)}
            className="flex items-center gap-1.5 bg-dark-bg text-white font-bold text-sm px-4 py-2.5 rounded-xl md:hidden cursor-pointer"
          >
            <FiSliders />
            <span>Filters</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
        
        {/* Sidebar Filter Panel - Desktop */}
        <aside className="hidden lg:block space-y-6">
          <div className="bg-white rounded-3xl border border-border-light p-6 space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="font-bold text-dark-bg">Filters</h3>
              <button
                onClick={handleClearFilters}
                className="text-xs text-primary-orange hover:underline cursor-pointer"
              >
                Clear All
              </button>
            </div>

            {/* Keyword Search inside Sidebar */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Search Keyword</span>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Model name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  onBlur={() => updateUrlParams({ search: searchTerm, page: 1 })}
                  onKeyDown={(e) => e.key === 'Enter' && updateUrlParams({ search: searchTerm, page: 1 })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl pl-4 pr-10 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"><FiSearch size={14} /></span>
              </div>
            </div>

            {/* Brand Dropdown */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Manufacturer</span>
              <select
                value={brandFilter}
                onChange={(e) => updateUrlParams({ brand: e.target.value, page: 1 })}
                className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary-orange cursor-pointer"
              >
                <option value="">All Brands</option>
                {brands.map((b) => (
                  <option key={b._id} value={b.slug}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* Category selection */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Category class</span>
              <select
                value={categoryFilter}
                onChange={(e) => updateUrlParams({ category: e.target.value, page: 1 })}
                className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary-orange cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="Popular">Popular Tractors</option>
                <option value="Electric">Electric Tractors</option>
                <option value="Mini">Mini Tractors</option>
                <option value="Upcoming">Upcoming Tractors</option>
                <option value="Latest Launches">Latest Launches</option>
              </select>
            </div>

            {/* Horsepower Filter Fields */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Horsepower Range</span>
              <div className="flex gap-2 items-center">
                <input
                  type="number"
                  placeholder="Min HP"
                  value={minHp}
                  onChange={(e) => setMinHp(e.target.value)}
                  onBlur={() => updateUrlParams({ minHp, page: 1 })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary-orange"
                />
                <span className="text-gray-400 text-xs">to</span>
                <input
                  type="number"
                  placeholder="Max HP"
                  value={maxHp}
                  onChange={(e) => setMaxHp(e.target.value)}
                  onBlur={() => updateUrlParams({ maxHp, page: 1 })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-primary-orange"
                />
              </div>
            </div>

            {/* Pricing range filter */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Budget limit (INR)</span>
              <div className="flex flex-col gap-2">
                <input
                  type="number"
                  placeholder="Min Price (e.g. 500000)"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  onBlur={() => updateUrlParams({ minPrice, page: 1 })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
                <input
                  type="number"
                  placeholder="Max Price (e.g. 900000)"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  onBlur={() => updateUrlParams({ maxPrice, page: 1 })}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:border-primary-orange"
                />
              </div>
            </div>

          </div>
        </aside>

        {/* Listing Grid */}
        <section className="lg:col-span-3 space-y-12">
          {loading ? (
            <GridSkeleton count={6} />
          ) : tractors.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {tractors.map((tractor) => (
                  <TractorCard key={tractor._id} tractor={tractor} />
                ))}
              </div>

              {/* Dynamic Pagination Control */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center space-x-2 pt-6 border-t border-border-light">
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => updateUrlParams({ page: idx + 1 })}
                      className={`w-10 h-10 rounded-full font-bold text-sm transition-all cursor-pointer ${
                        page === idx + 1
                          ? 'bg-primary-orange text-white'
                          : 'bg-white border border-border-light text-dark-bg hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="bg-white border border-border-light rounded-3xl py-24 text-center text-gray-400 font-medium">
              No tractors matched your search parameters. Please expand your filtering scopes.
            </div>
          )}
        </section>

      </div>

      {/* Mobile Drawer filter element */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex justify-end">
          <div className="w-80 bg-white h-full p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <h3 className="font-bold text-lg text-dark-bg">Filters</h3>
                <button onClick={() => setShowMobileFilters(false)} className="p-1"><FiX size={20} /></button>
              </div>

              <div className="space-y-6 mt-6">
                <input
                  type="text"
                  placeholder="Keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                />

                <select
                  value={brandFilter}
                  onChange={(e) => {
                    setBrandFilter(e.target.value);
                    updateUrlParams({ brand: e.target.value, page: 1 });
                  }}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                >
                  <option value="">All Brands</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b.slug}>{b.name}</option>
                  ))}
                </select>

                <select
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    updateUrlParams({ category: e.target.value, page: 1 });
                  }}
                  className="w-full bg-slate-50 border border-border-light rounded-xl px-3 py-2.5 text-xs focus:outline-none"
                >
                  <option value="">All Categories</option>
                  <option value="Popular">Popular Tractors</option>
                  <option value="Electric">Electric Tractors</option>
                  <option value="Mini">Mini Tractors</option>
                  <option value="Upcoming">Upcoming Tractors</option>
                  <option value="Latest Launches">Latest Launches</option>
                </select>

                <div className="flex gap-2 items-center">
                  <input
                    type="number"
                    placeholder="Min HP"
                    value={minHp}
                    onChange={(e) => setMinHp(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Max HP"
                    value={maxHp}
                    onChange={(e) => setMaxHp(e.target.value)}
                    className="w-full bg-slate-50 border border-border-light rounded-xl p-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-6 border-t border-slate-100">
              <button
                onClick={() => {
                  updateUrlParams({ search: searchTerm, minHp, maxHp });
                  setShowMobileFilters(false);
                }}
                className="w-full bg-primary-orange text-white font-bold py-3 rounded-xl shadow-md text-xs cursor-pointer"
              >
                Apply Filters
              </button>
              <button
                onClick={() => {
                  handleClearFilters();
                  setShowMobileFilters(false);
                }}
                className="w-full bg-gray-100 text-dark-bg font-bold py-3 rounded-xl text-xs cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default function TractorsPage() {
  return (
    <Suspense fallback={
      <div className="max-w-7xl mx-auto px-4 py-8">
        <GridSkeleton count={6} />
      </div>
    }>
      <TractorsListContent />
    </Suspense>
  );
}
