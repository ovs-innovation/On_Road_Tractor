import express from 'express';
import {
  getCompareHistory,
  saveCompareHistory,
  deleteCompareHistory,
} from '../controllers/compareHistoryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getCompareHistory)
  .post(protect, saveCompareHistory);

router.route('/:id')
  .delete(protect, deleteCompareHistory);

export default router;
