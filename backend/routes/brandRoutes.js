import express from 'express';
import {
  getBrands,
  getBrandBySlug,
  createBrand,
  updateBrand,
  deleteBrand,
} from '../controllers/brandController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getBrands)
  .post(protect, adminOnly, createBrand);

router.get('/:slug', getBrandBySlug);

router.route('/:id')
  .put(protect, adminOnly, updateBrand)
  .delete(protect, adminOnly, deleteBrand);

export default router;
