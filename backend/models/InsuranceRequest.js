import mongoose from 'mongoose';

const insuranceRequestSchema = new mongoose.Schema(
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
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    vehicleValue: {
      type: Number,
      required: false,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

const InsuranceRequest = mongoose.model('InsuranceRequest', insuranceRequestSchema);
export default InsuranceRequest;
