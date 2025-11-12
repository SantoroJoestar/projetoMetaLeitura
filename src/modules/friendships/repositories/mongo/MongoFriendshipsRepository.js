import { FriendshipsRepository } from '../FriendshipsRepository.js';
import { FriendshipModel } from '../../../../database/models/FriendshipModel.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoFriendshipsRepository extends FriendshipsRepository {
  async create(friendship) {
    const created = await FriendshipModel.create({
      _id: friendship.id,
      userId: friendship.userId,
      friendId: friendship.friendId,
      createdAt: friendship.createdAt,
      updatedAt: friendship.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const friendship = await FriendshipModel.findById(id).lean();
    if (!friendship) return null;
    return { ...friendship, id: friendship._id };
  }

  async findAll() {
    const friendships = await FriendshipModel.find().lean();
    return friendships.map((friendship) => ({ ...friendship, id: friendship._id }));
  }

  async update(id, friendship) {
    const updated = await FriendshipModel.findByIdAndUpdate(
      id,
      { ...friendship, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await FriendshipModel.findByIdAndDelete(id);
    return Boolean(result);
  }

  async findFriendsByUserId(userId) {
    const friendships = await FriendshipModel.find({ userId }).lean();
    return friendships.map((friendship) => ({
      ...friendship,
      id: friendship._id,
    }));
  }

  async areFriends(userId, friendId) {
    const exists = await FriendshipModel.exists({ userId, friendId });
    return Boolean(exists);
  }

  async removeFriendship(userId, friendId) {
    const result = await FriendshipModel.deleteMany({
      $or: [
        { userId, friendId },
        { userId: friendId, friendId: userId },
      ],
    });

    return result.deletedCount > 0;
  }
}


