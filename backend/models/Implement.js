import mongoose from 'mongoose';

const implementSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand',
      required: false,
    },
    price: {
      type: Number,
      required: true,
    },
    hpRequired: {
      type: String, // e.g. "35-45 HP"
      required: true,
    },
    specs: {
      type: Map,
      of: String,
    },
    features: [String],
    description: {
      type: String,
      default: '',
    },
    image: {
      type: String,
      required: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Implement = mongoose.model('Implement', implementSchema);
export default Implement;
