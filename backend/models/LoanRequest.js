import mongoose from 'mongoose';

const loanRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
    phone: {
      type: String,
      required: true,
    },
    tractor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tractor',
      required: false,
    },
    loanAmount: {
      type: Number,
      required: true,
    },
    downPayment: {
      type: Number,
      required: true,
    },
    bank: {
      type: String,
      required: true,
    },
    emiPreference: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

const LoanRequest = mongoose.model('LoanRequest', loanRequestSchema);
export default LoanRequest;
