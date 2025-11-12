import { FriendRequestsRepository } from '../FriendRequestsRepository.js';
import { FriendRequestModel } from '../../../../database/models/FriendRequestModel.js';
import { FriendRequestStatus } from '../../domain/FriendRequest.js';

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoFriendRequestsRepository extends FriendRequestsRepository {
  async create(request) {
    const created = await FriendRequestModel.create({
      _id: request.id,
      senderId: request.senderId,
      receiverId: request.receiverId,
      status: request.status,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const request = await FriendRequestModel.findById(id).lean();
    if (!request) return null;
    return { ...request, id: request._id };
  }

  async findPendingBetween(senderId, receiverId) {
    const request = await FriendRequestModel.findOne({
      senderId,
      receiverId,
      status: FriendRequestStatus.PENDING,
    }).lean();

    if (!request) return null;
    return { ...request, id: request._id };
  }

  async findIncomingByUserId(userId) {
    const requests = await FriendRequestModel.find({
      receiverId: userId,
      status: FriendRequestStatus.PENDING,
    })
      .sort({ createdAt: -1 })
      .lean();

    return requests.map((request) => ({ ...request, id: request._id }));
  }

  async findOutgoingByUserId(userId) {
    const requests = await FriendRequestModel.find({
      senderId: userId,
      status: FriendRequestStatus.PENDING,
    })
      .sort({ createdAt: -1 })
      .lean();

    return requests.map((request) => ({ ...request, id: request._id }));
  }

  async updateStatus(id, status) {
    const updated = await FriendRequestModel.findByIdAndUpdate(
      id,
      { status, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async delete(id) {
    const result = await FriendRequestModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


