import mongoose from 'mongoose';

const unlockedBadgeSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    badgeId: { type: String, required: true, index: true },
    unlockedAt: { type: Date, default: () => new Date() },
  },
  {
    versionKey: false,
  },
);

unlockedBadgeSchema.index({ userId: 1, badgeId: 1 }, { unique: true });

export const UnlockedBadgeModel = mongoose.model('UnlockedBadge', unlockedBadgeSchema);


