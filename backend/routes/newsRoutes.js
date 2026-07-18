import express from 'express';
import {
  getNews,
  getNewsBySlug,
  createNews,
  updateNews,
  deleteNews,
} from '../controllers/newsController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getNews)
  .post(protect, adminOnly, createNews);

router.get('/:slug', getNewsBySlug);

router.route('/:id')
  .put(protect, adminOnly, updateNews)
  .delete(protect, adminOnly, deleteNews);

export default router;
