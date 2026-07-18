import express from 'express';
import {
  getMyNotifications,
  markNotificationAsRead,
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getMyNotifications);

router.route('/:id/read')
  .put(protect, markNotificationAsRead);

export default router;
