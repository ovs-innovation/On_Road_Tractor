'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FiX, FiPlus, FiStar, FiFileText } from 'react-icons/fi';
import { useCompare } from '../../context/CompareContext';
import api from '../../utils/api';

const ComparePage = () => {
  const { compareItems, removeFromCompare, clearCompare, addToCompare } = useCompare();
  
  // Available models to choose for comparisons dynamically
  const [allTractors, setAllTractors] = useState([]);
  const [dropdownActiveIndex, setDropdownActiveIndex] = useState(null);

  useEffect(() => {
    const fetchTractors = async () => {
      try {
        const { data } = await api.get('/tractors?limit=50');
        setAllTractors(data.tractors || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchTractors();
  }, []);

  const handleSelectModel = (tractor, placeholderIndex) => {
    const res = addToCompare(tractor);
    if (!res.success) {
      alert(res.message);
    }
    setDropdownActiveIndex(null);
  };

  // Find the highest HP among compared models to highlight in green
  const maxHpValue = compareItems.length > 0 ? Math.max(...compareItems.map((item) => item.hp || 0)) : 0;
  // Find highest lifting capacity
  const maxLiftValue = compareItems.length > 0 ? Math.max(...compareItems.map((item) => item.specs?.hydraulics?.liftingCapacity || 0)) : 0;
  // Find lowest price
  const minPriceValue = compareItems.length > 0 ? Math.min(...compareItems.map((item) => item.minPrice || Infinity)) : Infinity;
  // Find longest warranty
  const maxWarrantyValue = compareItems.length > 0 ? Math.max(...compareItems.map((item) => item.specs?.warranty?.years || 0)) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Page Header */}
      <div className="flex justify-between items-center border-b border-border-light pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-dark-bg">Compare Tractors</h1>
          <p className="text-gray-500 text-sm mt-1">Analyze side-by-side details of up to 4 models</p>
        </div>
        {compareItems.length > 0 && (
          <button
            onClick={clearCompare}
            className="text-xs font-bold text-primary-orange hover:underline cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {compareItems.length === 0 ? (
        
        /* Empty Compare Grid Placeholder */
        <div className="bg-white border border-border-light rounded-3xl p-16 text-center max-w-2xl mx-auto space-y-6 shadow-premium">
          <div className="mx-auto w-16 h-16 rounded-full bg-primary-orange/10 flex items-center justify-center text-primary-orange">
            <FiFileText size={30} />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-dark-bg">Your comparison dock is empty</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">Select at least 2 models from the listings catalog or click below to search and add models.</p>
          </div>
          <Link
            href="/tractors"
            className="inline-block bg-primary-orange hover:bg-hover-orange text-white font-bold px-6 py-3 rounded-full text-xs shadow transition-all"
          >
            Browse Tractors
          </Link>
        </div>
        
      ) : (

        /* Comparison Matrix Grid */
        <div className="bg-white border border-border-light rounded-3xl overflow-hidden shadow-premium">
          <div className="overflow-x-auto">
            <table className="w-full table-fixed min-w-[800px]">
              
              {/* Sticky Table Header */}
              <thead>
                <tr className="border-b border-border-light bg-slate-50">
                  <th className="w-64 p-6 text-left font-bold text-xs uppercase tracking-wider text-gray-400">Specifications</th>
                  
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <th key={idx} className="p-6 text-left align-top border-l border-border-light relative">
                        {item ? (
                          <div className="space-y-4">
                            {/* Close Trigger */}
                            <button
                              onClick={() => removeFromCompare(item._id)}
                              className="absolute top-4 right-4 p-1 hover:bg-slate-200 rounded-full text-gray-400 hover:text-red-500 transition-all cursor-pointer"
                            >
                              <FiX size={16} />
                            </button>

                            {/* Media thumbnail */}
                            <div className="aspect-video w-3/4 rounded-xl overflow-hidden bg-slate-100 mb-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.images?.[0]} alt={item.name} className="w-full h-full object-cover" />
                            </div>

                            <div className="space-y-1">
                              <span className="text-[10px] font-bold text-primary-orange uppercase">{item.brand?.name}</span>
                              <h4 className="font-extrabold text-sm text-dark-bg line-clamp-1">{item.name}</h4>
                            </div>

                            <div>
                              <span className="text-[10px] text-gray-400 uppercase font-medium">Est. Ex-Showroom</span>
                              <p className="font-black text-dark-bg text-sm">
                                ₹ {((item.minPrice) / 100000).toFixed(2)} - {((item.maxPrice) / 100000).toFixed(2)} Lakh*
                              </p>
                            </div>
                          </div>
                        ) : (
                          
                          /* Add model option placeholder */
                          <div className="h-44 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center relative">
                            {dropdownActiveIndex === idx ? (
                              <div className="absolute inset-0 bg-white p-3 z-10 overflow-y-auto no-scrollbar flex flex-col gap-2 rounded-2xl">
                                <div className="flex justify-between items-center mb-1">
                                  <span className="text-[10px] font-bold uppercase text-gray-400">Add Tractor</span>
                                  <button onClick={() => setDropdownActiveIndex(null)} className="text-gray-400 hover:text-dark-bg"><FiX size={12} /></button>
                                </div>
                                <div className="space-y-1 text-left">
                                  {allTractors
                                    .filter((t) => !compareItems.some((item) => item._id === t._id))
                                    .slice(0, 8)
                                    .map((t) => (
                                      <button
                                        key={t._id}
                                        onClick={() => handleSelectModel(t, idx)}
                                        className="w-full text-left p-1.5 text-xs text-dark-bg hover:bg-slate-50 font-semibold rounded line-clamp-1 border-b border-slate-100"
                                      >
                                        {t.name}
                                      </button>
                                    ))}
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => setDropdownActiveIndex(idx)}
                                className="flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-primary-orange transition-colors cursor-pointer w-full h-full"
                              >
                                <FiPlus size={24} />
                                <span className="text-xs font-bold">Add Tractor Model</span>
                              </button>
                            )}
                          </div>

                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>

              {/* Specs Rows */}
              <tbody className="text-xs text-gray-500">
                
                {/* 1. HP Row */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Horsepower</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    const isBest = item && item.hp === maxHpValue;
                    return (
                      <td key={idx} className={`p-4 border-l border-border-light font-semibold ${isBest ? 'bg-emerald-50/60 text-emerald-700 font-extrabold' : 'text-dark-bg'}`}>
                        {item ? `${item.hp} HP` : '-'}
                        {isBest && <span className="ml-1.5 text-[9px] bg-emerald-100 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Best</span>}
                      </td>
                    );
                  })}
                </tr>

                {/* 2. Cylinders */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">No of Cylinders</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <td key={idx} className="p-4 border-l border-border-light text-dark-bg font-medium">
                        {item ? item.specs?.engine?.cylinders || '3' : '-'}
                      </td>
                    );
                  })}
                </tr>

                {/* 3. Engine Displacement CC */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Engine capacity (CC)</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <td key={idx} className="p-4 border-l border-border-light text-dark-bg font-medium">
                        {item ? (item.specs?.engine?.cc ? `${item.specs.engine.cc} CC` : 'N/A') : '-'}
                      </td>
                    );
                  })}
                </tr>

                {/* 4. Gearbox */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Gears Box Option</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <td key={idx} className="p-4 border-l border-border-light text-dark-bg font-medium">
                        {item ? item.specs?.transmission?.gearbox || '8 F + 2 R' : '-'}
                      </td>
                    );
                  })}
                </tr>

                {/* 5. Lifting Capacity */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Lifting Capacity</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    const lift = item?.specs?.hydraulics?.liftingCapacity || 0;
                    const isBest = item && lift === maxLiftValue;
                    return (
                      <td key={idx} className={`p-4 border-l border-border-light font-semibold ${isBest ? 'bg-emerald-50/60 text-emerald-700 font-extrabold' : 'text-dark-bg'}`}>
                        {item ? `${lift} kg` : '-'}
                        {isBest && <span className="ml-1.5 text-[9px] bg-emerald-100 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Best</span>}
                      </td>
                    );
                  })}
                </tr>

                {/* 6. Fuel Tank */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Fuel capacity</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <td key={idx} className="p-4 border-l border-border-light text-dark-bg font-medium">
                        {item ? (item.specs?.fuelTank?.capacity ? `${item.specs.fuelTank.capacity} Litres` : 'N/A') : '-'}
                      </td>
                    );
                  })}
                </tr>

                {/* 7. Warranty */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Warranty Years</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    const warranty = item?.specs?.warranty?.years || 0;
                    const isBest = item && warranty === maxWarrantyValue;
                    return (
                      <td key={idx} className={`p-4 border-l border-border-light font-semibold ${isBest ? 'bg-emerald-50/60 text-emerald-700 font-extrabold' : 'text-dark-bg'}`}>
                        {item ? `${warranty} Years` : '-'}
                        {isBest && <span className="ml-1.5 text-[9px] bg-emerald-100 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Longest</span>}
                      </td>
                    );
                  })}
                </tr>

                {/* 8. Price Parameter check */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Min Price Index</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    const isBest = item && item.minPrice === minPriceValue;
                    return (
                      <td key={idx} className={`p-4 border-l border-border-light font-semibold ${isBest ? 'bg-emerald-50/60 text-emerald-700 font-extrabold' : 'text-dark-bg'}`}>
                        {item ? `₹ ${formatLakhs(item.minPrice)}` : '-'}
                        {isBest && <span className="ml-1.5 text-[9px] bg-emerald-100 px-1.5 py-0.5 rounded-full uppercase tracking-wider">Cheapest</span>}
                      </td>
                    );
                  })}
                </tr>

                {/* Actions bottom links */}
                <tr className="border-b border-border-light">
                  <td className="p-4 font-bold text-dark-bg bg-slate-50/50">Showroom Action</td>
                  {Array.from({ length: 4 }).map((_, idx) => {
                    const item = compareItems[idx];
                    return (
                      <td key={idx} className="p-4 border-l border-border-light text-center">
                        {item ? (
                          <Link
                            href={`/tractors/slug/${item.slug}`}
                            className="inline-block bg-primary-orange hover:bg-hover-orange text-white font-bold py-2 px-4 rounded-xl text-[10px] shadow"
                          >
                            Quotation Info
                          </Link>
                        ) : (
                          '-'
                        )}
                      </td>
                    );
                  })}
                </tr>

              </tbody>

            </table>
          </div>
        </div>

      )}

    </div>
  );
};

export default ComparePage;
