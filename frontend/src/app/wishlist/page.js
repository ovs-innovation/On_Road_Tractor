'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiHeart, FiFolder } from 'react-icons/fi';
import { useWishlist } from '../../context/WishlistContext';
import api from '../../utils/api';
import TractorCard from '../../components/TractorCard';
import { GridSkeleton } from '../../components/Skeleton';

const WishlistPage = () => {
  const { wishlistIds } = useWishlist();
  const [tractors, setTractors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadWishlistItems = async () => {
      setLoading(true);
      try {
        if (wishlistIds.length === 0) {
          setTractors([]);
          setLoading(false);
          return;
        }

        // Query the catalog database
        const { data } = await api.get('/tractors?limit=50');
        // Filter elements locally
        const matching = (data.tractors || []).filter((t) => wishlistIds.includes(t._id));
        setTractors(matching);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadWishlistItems();
  }, [wishlistIds]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="border-b border-border-light pb-4">
        <h1 className="text-3xl font-extrabold text-dark-bg flex items-center gap-2">
          <FiHeart className="text-red-500 fill-red-500" />
          My Wishlist
        </h1>
        <p className="text-gray-500 text-sm mt-1">Manage models you saved for pricing reviews or enquiries</p>
      </div>

      {loading ? (
        <GridSkeleton count={3} />
      ) : tractors.length === 0 ? (
        
        /* Empty State */
        <div className="bg-white border border-border-light rounded-3xl p-16 text-center max-w-2xl mx-auto space-y-6 shadow-premium">
          <div className="mx-auto w-16 h-16 rounded-full bg-red-50 flex items-center justify-center text-red-500">
            <FiHeart size={30} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-dark-bg">Your wishlist is empty</h3>
            <p className="text-sm text-gray-500 max-w-xs mx-auto">Explore different tractor series and click on the heart icon to save items here.</p>
          </div>
          <Link
            href="/tractors"
            className="inline-block bg-primary-orange hover:bg-hover-orange text-white font-bold px-6 py-3 rounded-full text-xs shadow transition-all animate-bounce"
          >
            Explore Catalog
          </Link>
        </div>

      ) : (

        /* Saved Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {tractors.map((t) => (
            <TractorCard key={t._id} tractor={t} />
          ))}
        </div>

      )}

    </div>
  );
};

export default WishlistPage;
