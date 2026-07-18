import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD format
      required: true,
      default: () => new Date().toISOString().split('T')[0],
    },
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure fast counting of unique daily visitors
visitorSchema.index({ ip: 1, date: 1 }, { unique: true });

const Visitor = mongoose.model('Visitor', visitorSchema);
export default Visitor;
