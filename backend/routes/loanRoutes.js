import express from 'express';
import {
  submitLoanRequest,
  getLoans,
  getUserLoans,
  updateLoanStatus,
  deleteLoan,
} from '../controllers/loanController.js';
import { protect, adminOnly, optionalProtect } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .post(optionalProtect, submitLoanRequest)
  .get(protect, adminOnly, getLoans);

router.route('/my-loans')
  .get(protect, getUserLoans);

router.route('/:id')
  .put(protect, adminOnly, updateLoanStatus)
  .delete(protect, adminOnly, deleteLoan);

export default router;
