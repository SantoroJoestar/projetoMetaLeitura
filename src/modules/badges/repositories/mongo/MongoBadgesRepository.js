import { BadgesRepository } from '../BadgesRepository.js';
import { BadgeModel } from '../../../../database/models/BadgeModel.js';
import { UnlockedBadgeModel } from '../../../../database/models/UnlockedBadgeModel.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoBadgesRepository extends BadgesRepository {
  async create(badge) {
    const created = await BadgeModel.create({
      _id: badge.id,
      code: badge.code,
      name: badge.name,
      description: badge.description,
      points: badge.points,
      category: badge.category,
      icon: badge.icon,
      criteria: badge.criteria,
      createdAt: badge.createdAt,
      updatedAt: badge.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const badge = await BadgeModel.findById(id).lean();
    if (!badge) return null;
    return { ...badge, id: badge._id };
  }

  async findAll() {
    const badges = await BadgeModel.find().lean();
    return badges.map((badge) => ({ ...badge, id: badge._id }));
  }

  async update(id, badge) {
    const updated = await BadgeModel.findByIdAndUpdate(
      id,
      { ...badge, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await BadgeModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  async findByCode(code) {
    const badge = await BadgeModel.findOne({ code }).lean();
    if (!badge) return null;
    return { ...badge, id: badge._id };
  }

  async findUnlockedByUser(userId) {
    const unlocked = await UnlockedBadgeModel.find({ userId }).lean();
    if (!unlocked.length) {
      return [];
    }

    const badgeIds = unlocked.map((item) => item.badgeId);
    const badges = await BadgeModel.find({ _id: { $in: badgeIds } }).lean();
    const badgesMap = new Map(badges.map((badge) => [badge._id, { ...badge, id: badge._id }]));

    return badgeIds
      .map((id) => badgesMap.get(id))
      .filter(Boolean);
  }

  async unlockBadgeForUser(userId, badgeId) {
    await UnlockedBadgeModel.updateOne(
      { userId, badgeId },
      { userId, badgeId, unlockedAt: new Date() },
      { upsert: true },
    );
  }
}


