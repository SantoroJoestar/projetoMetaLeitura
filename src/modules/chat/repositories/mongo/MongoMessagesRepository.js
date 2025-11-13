import mongoose from 'mongoose';
import { MessagesRepository } from '../MessagesRepository.js';

const messageSchema = new mongoose.Schema(
  {
    _id: { type: String },
    senderId: { type: String, required: true, index: true },
    channelType: { type: String, enum: ['general', 'private', 'community'], default: 'general' },
    recipientId: { type: String, default: null },
    communityId: { type: String, default: null, index: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

messageSchema.index({ channelType: 1, createdAt: -1 });
messageSchema.index({ senderId: 1, recipientId: 1, createdAt: -1 });
messageSchema.index({ communityId: 1, createdAt: -1 });

const MessageModel = mongoose.model('ChatMessage', messageSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoMessagesRepository extends MessagesRepository {
  async create(message) {
    const created = await MessageModel.create({
      _id: message.id,
      senderId: message.senderId,
      channelType: message.channelType,
      recipientId: message.recipientId,
      communityId: message.communityId,
      content: message.content,
      createdAt: message.createdAt,
      updatedAt: message.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const message = await MessageModel.findById(id).lean();
    if (!message) return null;
    return { ...message, id: message._id };
  }

  async findByGeneralChannel({ limit = 50 } = {}) {
    const messages = await MessageModel.find({ channelType: 'general' })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return messages.map((message) => ({ ...message, id: message._id })).reverse();
  }

  async findPrivateConversation(userIdA, userIdB, { limit = 50 } = {}) {
    const messages = await MessageModel.find({
      channelType: 'private',
      $or: [
        { senderId: userIdA, recipientId: userIdB },
        { senderId: userIdB, recipientId: userIdA },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return messages.map((message) => ({ ...message, id: message._id })).reverse();
  }

  async findByCommunity(communityId, { limit = 50 } = {}) {
    const messages = await MessageModel.find({
      channelType: 'community',
      communityId,
    })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return messages.map((message) => ({ ...message, id: message._id })).reverse();
  }
}


