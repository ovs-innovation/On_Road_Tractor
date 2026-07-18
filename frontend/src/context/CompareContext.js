'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';

const CompareContext = createContext();

export const CompareProvider = ({ children }) => {
  const [compareItems, setCompareItems] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('compare');
      if (stored) {
        try {
          setCompareItems(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const addToCompare = (tractor) => {
    if (compareItems.some((item) => item._id === tractor._id)) {
      return { success: false, message: 'Already in comparison list!' };
    }
    if (compareItems.length >= 4) {
      return { success: false, message: 'You can compare up to 4 tractors!' };
    }
    const updated = [...compareItems, tractor];
    setCompareItems(updated);
    localStorage.setItem('compare', JSON.stringify(updated));
    return { success: true, message: 'Added to comparison list!' };
  };

  const removeFromCompare = (tractorId) => {
    const updated = compareItems.filter((item) => item._id !== tractorId);
    setCompareItems(updated);
    localStorage.setItem('compare', JSON.stringify(updated));
  };

  const clearCompare = () => {
    setCompareItems([]);
    localStorage.removeItem('compare');
  };

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        addToCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => useContext(CompareContext);
export default CompareContext;
