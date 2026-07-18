import express from 'express';
import {
  getTractors,
  getTractorBySlug,
  getTractorById,
  createTractor,
  updateTractor,
  deleteTractor,
} from '../controllers/tractorController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getTractors)
  .post(protect, adminOnly, createTractor);

router.get('/slug/:slug', getTractorBySlug);

router.route('/:id')
  .get(getTractorById)
  .put(protect, adminOnly, updateTractor)
  .delete(protect, adminOnly, deleteTractor);

export default router;
