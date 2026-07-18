import express from 'express';
import {
  getVideos,
  createVideo,
  updateVideo,
  deleteVideo,
} from '../controllers/videoController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getVideos)
  .post(protect, adminOnly, createVideo);

router.route('/:id')
  .put(protect, adminOnly, updateVideo)
  .delete(protect, adminOnly, deleteVideo);

export default router;
