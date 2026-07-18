import express from 'express';
import {
  submitInsuranceRequest,
  getInsuranceRequests,
  getUserInsuranceRequests,
  updateInsuranceStatus,
  deleteInsuranceRequest,
} from '../controllers/insuranceController.js';
import { protect, adminOnly, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(optionalProtect, submitInsuranceRequest)
  .get(protect, adminOnly, getInsuranceRequests);

router.route('/my-insurance')
  .get(protect, getUserInsuranceRequests);

router.route('/:id')
  .put(protect, adminOnly, updateInsuranceStatus)
  .delete(protect, adminOnly, deleteInsuranceRequest);

export default router;
