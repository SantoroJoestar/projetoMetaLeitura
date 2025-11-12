import mongoose from 'mongoose';
import { SharedSessionInvitesRepository } from '../SharedSessionInvitesRepository.js';

const sharedSessionInviteSchema = new mongoose.Schema(
  {
    _id: { type: String },
    creatorId: { type: String, required: true, index: true },
    participantId: { type: String, required: true, index: true },
    bookId: { type: String, required: true },
    durationMinutes: { type: Number, required: true },
    scheduledAt: { type: Date, default: null },
    status: { type: String, enum: ['pending', 'accepted', 'declined', 'completed'], default: 'pending' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

sharedSessionInviteSchema.index({ creatorId: 1, participantId: 1, status: 1 });

const SharedSessionInviteModel = mongoose.model('SharedSessionInvite', sharedSessionInviteSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoSharedSessionInvitesRepository extends SharedSessionInvitesRepository {
  async create(invite) {
    const created = await SharedSessionInviteModel.create({
      _id: invite.id,
      creatorId: invite.creatorId,
      participantId: invite.participantId,
      bookId: invite.bookId,
      durationMinutes: invite.durationMinutes,
      scheduledAt: invite.scheduledAt,
      status: invite.status,
      createdAt: invite.createdAt,
      updatedAt: invite.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const invite = await SharedSessionInviteModel.findById(id).lean();
    if (!invite) return null;
    return { ...invite, id: invite._id };
  }

  async findByParticipant(userId) {
    const invites = await SharedSessionInviteModel.find({
      $or: [{ participantId: userId }, { creatorId: userId }],
    })
      .sort({ createdAt: -1 })
      .lean();

    return invites.map((invite) => ({ ...invite, id: invite._id }));
  }

  async findPendingBetween(creatorId, participantId) {
    const invite = await SharedSessionInviteModel.findOne({
      creatorId,
      participantId,
      status: 'pending',
    }).lean();

    if (!invite) return null;
    return { ...invite, id: invite._id };
  }

  async findByUsers(creatorId, participantId) {
    const invites = await SharedSessionInviteModel.find({
      $or: [
        { creatorId, participantId },
        { creatorId: participantId, participantId: creatorId },
      ],
    })
      .sort({ createdAt: -1 })
      .lean();

    return invites.map((invite) => ({ ...invite, id: invite._id }));
  }

  async update(id, payload) {
    const updated = await SharedSessionInviteModel.findByIdAndUpdate(
      id,
      { ...payload, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await SharedSessionInviteModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


