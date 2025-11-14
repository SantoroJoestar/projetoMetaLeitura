import { Schema, model } from 'mongoose';
import { CommunityMembersRepository } from '../CommunityMembersRepository.js';

const communityMemberSchema = new Schema(
  {
    _id: { type: String },
    communityId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    role: { type: String, enum: ['owner', 'admin', 'member'], default: 'member' },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

communityMemberSchema.index({ communityId: 1, userId: 1 }, { unique: true });

const CommunityMemberModel = model('CommunityMember', communityMemberSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoCommunityMembersRepository extends CommunityMembersRepository {
  async create(member) {
    const created = await CommunityMemberModel.create({
      _id: member.id,
      communityId: member.communityId,
      userId: member.userId,
      role: member.role,
      createdAt: member.createdAt,
      updatedAt: member.updatedAt,
    });

    return toPlain(created);
  }

  async findByCommunityId(communityId) {
    const members = await CommunityMemberModel.find({ communityId }).lean();
    return members.map((member) => ({ ...member, id: member._id }));
  }

  async findByUserId(userId) {
    const memberships = await CommunityMemberModel.find({ userId }).lean();
    return memberships.map((member) => ({ ...member, id: member._id }));
  }

  async findByCommunityAndUser(communityId, userId) {
    const member = await CommunityMemberModel.findOne({ communityId, userId }).lean();
    if (!member) return null;
    return { ...member, id: member._id };
  }

  async isMember(communityId, userId) {
    const member = await CommunityMemberModel.findOne({ communityId, userId }).lean();
    return Boolean(member);
  }

  async deleteByCommunityAndUser(communityId, userId) {
    const result = await CommunityMemberModel.findOneAndDelete({ communityId, userId }).lean();
    if (!result) return null;
    return { ...result, id: result._id };
  }

  async update(id, updates) {
    const updated = await CommunityMemberModel.findByIdAndUpdate(
      id,
      { ...updates, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }
}
