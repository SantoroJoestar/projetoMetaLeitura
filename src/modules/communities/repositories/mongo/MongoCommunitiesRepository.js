import { Schema, model } from 'mongoose';
import { CommunitiesRepository } from '../CommunitiesRepository.js';

const communitySchema = new Schema(
  {
    _id: { type: String },
    ownerId: { type: String, required: true, index: true },
    name: { type: String, required: true, index: true },
    description: { type: String, default: '' },
    coverUrl: { type: String, default: null },
    visibility: { type: String, enum: ['public', 'private'], default: 'public', index: true },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

communitySchema.index({ name: 'text', description: 'text' });

const CommunityModel = model('Community', communitySchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoCommunitiesRepository extends CommunitiesRepository {
  async create(community) {
    const created = await CommunityModel.create({
      _id: community.id,
      ownerId: community.ownerId,
      name: community.name,
      description: community.description,
      coverUrl: community.coverUrl,
      visibility: community.visibility,
      createdAt: community.createdAt,
      updatedAt: community.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const community = await CommunityModel.findById(id).lean();
    if (!community) return null;
    return { ...community, id: community._id };
  }

  async findByOwnerId(ownerId) {
    const communities = await CommunityModel.find({ ownerId }).lean();
    return communities.map((community) => ({ ...community, id: community._id }));
  }

  async findAll({ limit = 50, visibility } = {}) {
    const query = {};
    if (visibility) {
      query.visibility = visibility;
    }

    const communities = await CommunityModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return communities.map((community) => ({ ...community, id: community._id }));
  }

  async findManyByIds(ids) {
    if (!ids?.length) {
      return [];
    }

    const communities = await CommunityModel.find({ _id: { $in: ids } }).lean();
    return communities.map((community) => ({ ...community, id: community._id }));
  }

  async searchByName(term, { limit = 25, visibility } = {}) {
    if (!term) {
      return this.findAll({ limit, visibility });
    }

    const query = { name: { $regex: term, $options: 'i' } };
    if (visibility) {
      query.visibility = visibility;
    }

    const communities = await CommunityModel.find(query)
      .limit(limit)
      .lean();

    return communities.map((community) => ({ ...community, id: community._id }));
  }

  async update(id, payload) {
    const updated = await CommunityModel.findByIdAndUpdate(
      id,
      { ...payload, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }
}
