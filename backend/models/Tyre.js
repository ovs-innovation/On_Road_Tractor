import mongoose from 'mongoose';

const tyreSchema = new mongoose.Schema(
  {
    brand: {
      type: String, // e.g. MRF, BKT, Apollo
      required: true,
    },
    model: {
      type: String,
      required: true,
    },
    size: {
      type: String, // e.g. "13.6-28" or "6.00-16"
      required: true,
    },
    type: {
      type: String,
      enum: ['Front', 'Rear'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    specs: {
      type: Map,
      of: String,
    },
    image: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Tyre = mongoose.model('Tyre', tyreSchema);
export default Tyre;
