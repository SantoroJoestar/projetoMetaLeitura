import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    _id: { type: String },
    code: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    points: { type: Number, default: 50 },
    category: { type: String, default: 'consistência' },
    icon: { type: String, default: null },
    criteria: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

export const BadgeModel = mongoose.model('Badge', badgeSchema);


