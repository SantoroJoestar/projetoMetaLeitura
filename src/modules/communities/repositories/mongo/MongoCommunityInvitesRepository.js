import { Schema, model } from 'mongoose';
import { CommunityInvitesRepository } from '../CommunityInvitesRepository.js';

const communityInviteSchema = new Schema(
  {
    _id: { type: String },
    communityId: { type: String, required: true, index: true },
    inviterId: { type: String, required: true },
    inviteeId: { type: String, required: true, index: true },
    status: { type: String, enum: ['pending', 'accepted', 'declined'], default: 'pending', index: true },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

const CommunityInviteModel = model('CommunityInvite', communityInviteSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoCommunityInvitesRepository extends CommunityInvitesRepository {
  async create(invite) {
    const created = await CommunityInviteModel.create({
      _id: invite.id,
      communityId: invite.communityId,
      inviterId: invite.inviterId,
      inviteeId: invite.inviteeId,
      status: invite.status,
      createdAt: invite.createdAt,
      updatedAt: invite.updatedAt,
    });

    return toPlain(created);
  }

  async update(id, invite) {
    const updated = await CommunityInviteModel.findByIdAndUpdate(
      id,
      { ...invite, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async findById(id) {
    const invite = await CommunityInviteModel.findById(id).lean();
    if (!invite) return null;
    return { ...invite, id: invite._id };
  }

  async findPendingByInvitee(inviteeId) {
    const invites = await CommunityInviteModel.find({ inviteeId, status: 'pending' })
      .sort({ createdAt: -1 })
      .lean();
    return invites.map((invite) => ({ ...invite, id: invite._id }));
  }

  async findPendingByCommunity(communityId) {
    const invites = await CommunityInviteModel.find({ communityId, status: 'pending' }).lean();
    return invites.map((invite) => ({ ...invite, id: invite._id }));
  }

  async findByCommunityAndInvitee(communityId, inviteeId) {
    const invite = await CommunityInviteModel.findOne({ communityId, inviteeId }).lean();
    if (!invite) return null;
    return { ...invite, id: invite._id };
  }
}
