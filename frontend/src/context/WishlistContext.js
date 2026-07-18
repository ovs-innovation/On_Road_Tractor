'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user, toggleWishlistApi } = useAuth();
  const [guestWishlist, setGuestWishlist] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && !user) {
      const stored = localStorage.getItem('wishlist');
      if (stored) {
        try {
          setGuestWishlist(JSON.parse(stored));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [user]);

  const toggleWishlist = async (tractorId) => {
    if (user) {
      await toggleWishlistApi(tractorId);
    } else {
      let updated = [];
      if (guestWishlist.includes(tractorId)) {
        updated = guestWishlist.filter((id) => id !== tractorId);
      } else {
        updated = [...guestWishlist, tractorId];
      }
      setGuestWishlist(updated);
      localStorage.setItem('wishlist', JSON.stringify(updated));
    }
  };

  const inWishlist = (tractorId) => {
    if (user) {
      // User wishlist is populated with object IDs or full objects depending on route, check both
      return user.wishlist?.some(
        (item) => (typeof item === 'string' ? item === tractorId : item._id === tractorId)
      );
    }
    return guestWishlist.includes(tractorId);
  };

  const getWishlistIds = () => {
    if (user) {
      return user.wishlist?.map((item) => (typeof item === 'string' ? item : item._id)) || [];
    }
    return guestWishlist;
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistIds: getWishlistIds(),
        toggleWishlist,
        inWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
export default WishlistContext;
