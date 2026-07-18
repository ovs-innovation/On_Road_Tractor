import LoanRequest from '../models/LoanRequest.js';
import Notification from '../models/Notification.js';

// @desc    Submit a new loan request
// @route   POST /api/loans
// @access  Public (or Private if logged in)
export const submitLoanRequest = async (req, res) => {
  const { name, email, phone, tractor, loanAmount, downPayment, bank, emiPreference } = req.body;

  try {
    const loan = new LoanRequest({
      user: req.user ? req.user._id : null,
      name,
      email,
      phone,
      tractor: tractor || null,
      loanAmount,
      downPayment,
      bank,
      emiPreference,
    });

    const createdLoan = await loan.save();

    // Create admin notification
    await Notification.create({
      title: 'New Loan Application',
      message: `New loan application of ₹${loanAmount} submitted by ${name} (${bank}).`,
      type: 'loan_requested',
      isAdminNotification: true,
    });

    res.status(201).json(createdLoan);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all loan requests (admin)
// @route   GET /api/loans
// @access  Private/Admin
export const getLoans = async (req, res) => {
  try {
    const loans = await LoanRequest.find({})
      .populate('tractor', 'name slug')
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get loan requests submitted by the logged-in user
// @route   GET /api/loans/my-loans
// @access  Private
export const getUserLoans = async (req, res) => {
  try {
    const loans = await LoanRequest.find({ user: req.user._id })
      .populate('tractor', 'name slug images')
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update loan request status (admin)
// @route   PUT /api/loans/:id
// @access  Private/Admin
export const updateLoanStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const loan = await LoanRequest.findById(req.params.id);

    if (loan) {
      loan.status = status || loan.status;
      const updatedLoan = await loan.save();

      // Create notification for the user if associated
      if (loan.user) {
        await Notification.create({
          recipient: loan.user,
          title: `Loan Application Update`,
          message: `Your loan application of ₹${loan.loanAmount} at ${loan.bank} is now ${loan.status.toUpperCase()}.`,
          type: 'loan_status_update',
        });
      }

      res.json(updatedLoan);
    } else {
      res.status(404).json({ message: 'Loan request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete loan request (admin)
// @route   DELETE /api/loans/:id
// @access  Private/Admin
export const deleteLoan = async (req, res) => {
  try {
    const loan = await LoanRequest.findById(req.params.id);

    if (loan) {
      await loan.deleteOne();
      res.json({ message: 'Loan request removed' });
    } else {
      res.status(404).json({ message: 'Loan request not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
