import express from 'express';
import {
  submitReview,
  getReviews,
  getUserReviews,
  approveReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, adminOnly, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(optionalProtect, submitReview)
  .get(optionalProtect, getReviews);

router.route('/my-reviews')
  .get(protect, getUserReviews);

router.route('/:id/approve')
  .put(protect, adminOnly, approveReview);

router.route('/:id')
  .delete(protect, adminOnly, deleteReview);

export default router;
