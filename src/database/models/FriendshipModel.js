import mongoose from 'mongoose';

const friendshipSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    friendId: { type: String, required: true, index: true },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

friendshipSchema.index({ userId: 1, friendId: 1 }, { unique: true });

export const FriendshipModel = mongoose.model('Friendship', friendshipSchema);


