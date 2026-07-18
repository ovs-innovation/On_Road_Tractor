import mongoose from 'mongoose';

const compareHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tractors: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Tractor',
      },
    ],
  },
  {
    timestamps: true,
  }
);

const CompareHistory = mongoose.model('CompareHistory', compareHistorySchema);
export default CompareHistory;
