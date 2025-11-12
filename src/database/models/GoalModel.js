import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    targetValue: { type: Number, required: true },
    progressValue: { type: Number, default: 0 },
    startDate: { type: Date, default: () => new Date() },
    endDate: { type: Date, default: null },
    status: { type: String, default: 'active' },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

export const GoalModel = mongoose.model('Goal', goalSchema);


