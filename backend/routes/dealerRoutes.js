import express from 'express';
import {
  getDealers,
  getDealerLocations,
  createDealer,
  updateDealer,
  deleteDealer,
} from '../controllers/dealerController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getDealers)
  .post(protect, adminOnly, createDealer);

router.get('/locations', getDealerLocations);

router.route('/:id')
  .put(protect, adminOnly, updateDealer)
  .delete(protect, adminOnly, deleteDealer);

export default router;
