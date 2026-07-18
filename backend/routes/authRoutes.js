import express from 'express';
import {
  registerUser,
  authUser,
  getUserProfile,
  updateUserProfile,
  syncWishlist,
  toggleWishlist,
  toggleSaveDealer,
  addToRecentlyViewed,
  getRecentlyViewed,
  getUserDashboardStats,
} from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);
router.post('/sync-wishlist', protect, syncWishlist);
router.post('/wishlist', protect, toggleWishlist);
router.post('/save-dealer', protect, toggleSaveDealer);
router.route('/recently-viewed')
  .post(protect, addToRecentlyViewed)
  .get(protect, getRecentlyViewed);
router.get('/dashboard-stats', protect, getUserDashboardStats);

export default router;
