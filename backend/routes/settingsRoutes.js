import express from 'express';
import {
  getSettings,
  updateSettings,
  getCoupons,
  createCoupon,
  deleteCoupon,
} from '../controllers/settingsController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getSettings)
  .put(protect, adminOnly, updateSettings);

router.route('/coupons')
  .get(getCoupons)
  .post(protect, adminOnly, createCoupon);

router.route('/coupons/:id')
  .delete(protect, adminOnly, deleteCoupon);

export default router;
