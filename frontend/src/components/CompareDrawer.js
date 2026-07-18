'use client';

import React from 'react';
import Link from 'next/link';
import { FiX, FiGitCommit } from 'react-icons/fi';
import { useCompare } from '../context/CompareContext';

const CompareDrawer = () => {
  const { compareItems, removeFromCompare, clearCompare } = useCompare();

  if (compareItems.length === 0) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-dark-bg/95 text-white border-t border-gray-800 shadow-2xl backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Drawer Title */}
        <div className="flex items-center space-x-3">
          <div className="bg-primary-orange p-2 rounded-full text-white">
            <FiGitCommit size={20} />
          </div>
          <div>
            <h4 className="font-bold text-sm">Comparing Tractors ({compareItems.length}/4)</h4>
            <p className="text-xs text-gray-400">View side-by-side specifications details</p>
          </div>
        </div>

        {/* Selected Tractor Thumbnails */}
        <div className="flex flex-wrap items-center gap-3">
          {compareItems.map((item) => (
            <div key={item._id} className="relative bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-xl flex items-center space-x-2">
              <span className="text-xs font-semibold text-gray-300 line-clamp-1 max-w-[120px]">{item.name}</span>
              <button
                onClick={() => removeFromCompare(item._id)}
                className="text-gray-400 hover:text-red-400 p-0.5 rounded transition-colors cursor-pointer"
              >
                <FiX size={14} />
              </button>
            </div>
          ))}

          {compareItems.length > 0 && (
            <button
              onClick={clearCompare}
              className="text-xs text-gray-400 hover:text-white underline cursor-pointer ml-2"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Compare Trigger CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            href="/compare"
            className="bg-primary-orange hover:bg-hover-orange text-white font-bold text-sm px-6 py-2.5 rounded-full shadow-md transition-all flex items-center space-x-2"
          >
            <span>Compare Now</span>
          </Link>
        </div>

      </div>
    </div>
  );
};

export default CompareDrawer;
