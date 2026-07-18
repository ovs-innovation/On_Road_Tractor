import mongoose from 'mongoose';

const tractorSchema = new mongoose.Schema(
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
      required: true,
    },
    minPrice: {
      type: Number,
      required: true,
    },
    maxPrice: {
      type: Number,
      required: true,
    },
    hp: {
      type: Number,
      required: true,
    },
    rating: {
      type: Number,
      default: 4.5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
    },
    category: {
      type: String,
      enum: ['Popular', 'Electric', 'Mini', 'Upcoming', 'Latest Launches'],
      default: 'Popular',
    },
    specs: {
      engine: {
        hp: Number,
        cylinders: Number,
        rpm: Number,
        coolant: String,
        filter: String,
        cc: Number,
      },
      transmission: {
        clutch: String,
        gearbox: String,
        battery: String,
        alternator: String,
        forwardSpeed: String,
        reverseSpeed: String,
      },
      hydraulics: {
        liftingCapacity: Number, // in kg
        linkage: String,
        valves: String,
      },
      tyres: {
        front: String,
        rear: String,
      },
      warranty: {
        years: Number,
        hours: Number,
      },
      mileage: {
        type: String,
        default: '12-15 kmpl equivalent / optimal',
      },
      fuelTank: {
        capacity: Number, // in Litres
      },
    },
    features: [String],
    pros: [String],
    cons: [String],
    images: [String],
    videoUrl: String,
    brochureUrl: String,
    colors: [String],
    stock: {
      type: Number,
      default: 10,
    },
    status: {
      type: String,
      enum: ['active', 'draft'],
      default: 'active',
    },
    seoTitle: {
      type: String,
      default: '',
    },
    seoDescription: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Tractor = mongoose.model('Tractor', tractorSchema);
export default Tractor;
