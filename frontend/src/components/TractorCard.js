'use client';

import React from 'react';
import Link from 'next/link';
import { FiHeart, FiGitCommit, FiStar } from 'react-icons/fi';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

// Utility helper to format INR numbers to Lakhs
const formatLakhs = (num) => {
  if (!num) return '';
  return `${(num / 100000).toFixed(2)} Lakh*`;
};

const TractorCard = ({ tractor }) => {
  const { toggleWishlist, inWishlist } = useWishlist();
  const { compareItems, addToCompare, removeFromCompare } = useCompare();

  const isWished = inWishlist(tractor._id);
  const isComparing = compareItems.some((item) => item._id === tractor._id);

  const handleWishlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(tractor._id);
  };

  const handleCompareClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isComparing) {
      removeFromCompare(tractor._id);
    } else {
      const res = addToCompare(tractor);
      if (!res.success) {
        alert(res.message);
      }
    }
  };

  return (
    <div className="group relative bg-white rounded-3xl overflow-hidden shadow-premium shadow-premium-hover border border-border-light flex flex-col h-full">
      
      {/* Card Header Media Block */}
      <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
        <Link href={`/tractors/slug/${tractor.slug}`} className="block h-full w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={tractor.images?.[0] || 'https://images.unsplash.com/photo-1599933333919-482085dc3c95?auto=format&fit=crop&q=80&w=400'}
            alt={tractor.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Wishlist Button Overlay */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-4 right-4 p-2.5 rounded-full bg-white/80 hover:bg-white text-gray-700 hover:text-primary-orange transition-all backdrop-blur-sm shadow-md cursor-pointer"
        >
          <FiHeart className={`w-5 h-5 ${isWished ? 'fill-primary-orange text-primary-orange' : ''}`} />
        </button>

        {/* Compare Checkbox Overlay */}
        <button
          onClick={handleCompareClick}
          className={`absolute top-4 left-4 p-2.5 rounded-full transition-all backdrop-blur-sm shadow-md cursor-pointer flex items-center justify-center ${
            isComparing
              ? 'bg-primary-orange text-white'
              : 'bg-white/80 hover:bg-white text-gray-700 hover:text-primary-orange'
          }`}
        >
          <FiGitCommit className="w-5 h-5" />
        </button>

        {/* Category Pill */}
        {tractor.category && (
          <span className="absolute bottom-4 left-4 text-[10px] font-bold tracking-wider uppercase bg-dark-bg text-white px-3 py-1 rounded-full">
            {tractor.category}
          </span>
        )}
      </div>

      {/* Card Specifications Content */}
      <div className="p-6 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-primary-orange tracking-widest uppercase">
              {tractor.brand?.name || 'Brand'}
            </span>
            <div className="flex items-center text-amber-500 space-x-1 text-sm font-bold">
              <FiStar className="fill-amber-500" />
              <span>{tractor.rating?.toFixed(1) || '4.5'}</span>
            </div>
          </div>

          <Link href={`/tractors/slug/${tractor.slug}`} className="block">
            <h3 className="text-lg font-bold text-dark-bg hover:text-primary-orange transition-colors line-clamp-1">
              {tractor.name}
            </h3>
          </Link>

          {/* Quick Specifications Grid */}
          <div className="grid grid-cols-3 gap-2 my-4 border-y border-border-light py-3 text-center text-xs text-gray-500">
            <div>
              <p className="font-bold text-dark-bg text-sm">{tractor.hp} HP</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Power</p>
            </div>
            <div>
              <p className="font-bold text-dark-bg text-sm">{tractor.specs?.engine?.cylinders || 3}</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Cylinders</p>
            </div>
            <div>
              <p className="font-bold text-dark-bg text-sm">{tractor.specs?.hydraulics?.liftingCapacity || 1500} kg</p>
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Lift Cap.</p>
            </div>
          </div>
        </div>

        {/* Price and CTA Block */}
        <div>
          <div className="flex flex-col mb-4">
            <span className="text-xs text-gray-400 tracking-wide font-medium">Estimated On-Road Price</span>
            <span className="text-lg font-extrabold text-dark-bg">
              ₹ {formatLakhs(tractor.minPrice)} - {formatLakhs(tractor.maxPrice)}
            </span>
          </div>

          <Link
            href={`/tractors/slug/${tractor.slug}`}
            className="block text-center bg-primary-orange hover:bg-hover-orange text-white font-bold text-sm py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg"
          >
            View On Road Price
          </Link>
        </div>

      </div>

    </div>
  );
};

export default TractorCard;
