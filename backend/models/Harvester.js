import mongoose from 'mongoose';

const harvesterSchema = new mongoose.Schema(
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

const Harvester = mongoose.model('Harvester', harvesterSchema);
export default Harvester;
