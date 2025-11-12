import mongoose from 'mongoose';

const friendRequestSchema = new mongoose.Schema(
  {
    _id: { type: String },
    senderId: { type: String, required: true, index: true },
    receiverId: { type: String, required: true, index: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

friendRequestSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });

export const FriendRequestModel = mongoose.model('FriendRequest', friendRequestSchema);


