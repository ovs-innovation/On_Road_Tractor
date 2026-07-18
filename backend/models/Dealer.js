import mongoose from 'mongoose';

const dealerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    logo: {
      type: String,
      default: '',
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
      index: true,
    },
    state: {
      type: String,
      required: true,
      index: true,
    },
    phone: {
      type: String,
      required: true,
    },
    whatsapp: {
      type: String,
      default: '',
    },
    email: {
      type: String,
      default: '',
    },
    locationMap: {
      type: String, // Google Maps Iframe or link
      default: '',
    },
    gallery: [String],
    workingHours: {
      type: String,
      default: '9:00 AM - 6:00 PM (Mon-Sat)',
    },
    rating: {
      type: Number,
      default: 4.8,
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active',
    },
  },
  {
    timestamps: true,
  }
);

const Dealer = mongoose.model('Dealer', dealerSchema);
export default Dealer;
