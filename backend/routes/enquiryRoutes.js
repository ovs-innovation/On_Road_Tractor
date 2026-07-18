import express from 'express';
import {
  submitEnquiry,
  getEnquiries,
  getMyEnquiries,
  updateEnquiryStatus,
  deleteEnquiry,
} from '../controllers/enquiryController.js';
import { protect, adminOnly, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(optionalProtect, submitEnquiry)
  .get(protect, adminOnly, getEnquiries);

router.route('/my-enquiries')
  .get(protect, getMyEnquiries);

router.route('/:id')
  .put(protect, adminOnly, updateEnquiryStatus)
  .delete(protect, adminOnly, deleteEnquiry);

export default router;
