import { NotificationsRepository } from '../NotificationsRepository.js';
import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    _id: { type: String },
    userId: { type: String, required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    readAt: { type: Date, default: null },
    createdAt: { type: Date, default: () => new Date() },
    updatedAt: { type: Date, default: () => new Date() },
  },
  { versionKey: false },
);

const NotificationModel = mongoose.model('Notification', notificationSchema);

function toPlain(doc) {
  if (!doc) return null;
  const obj = doc.toObject();
  obj.id = obj._id;
  delete obj._id;
  return obj;
}

export class MongoNotificationsRepository extends NotificationsRepository {
  async create(notification) {
    const created = await NotificationModel.create({
      _id: notification.id,
      userId: notification.userId,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      metadata: notification.metadata,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    });

    return toPlain(created);
  }

  async findById(id) {
    const notification = await NotificationModel.findById(id).lean();
    if (!notification) return null;
    return { ...notification, id: notification._id };
  }

  async findByUserId(userId, { limit = 50 } = {}) {
    const notifications = await NotificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return notifications.map((notification) => ({ ...notification, id: notification._id }));
  }

  async findUnreadByUserId(userId) {
    const notifications = await NotificationModel.find({ userId, readAt: null })
      .sort({ createdAt: -1 })
      .lean();

    return notifications.map((notification) => ({ ...notification, id: notification._id }));
  }

  async update(id, payload) {
    const updated = await NotificationModel.findByIdAndUpdate(
      id,
      { ...payload, updatedAt: new Date() },
      { new: true },
    ).lean();

    if (!updated) return null;
    return { ...updated, id: updated._id };
  }

  async markAllAsRead(userId) {
    await NotificationModel.updateMany(
      { userId, readAt: null },
      { readAt: new Date(), updatedAt: new Date() },
    );
  }

  async delete(id) {
    const result = await NotificationModel.findByIdAndDelete(id);
    return Boolean(result);
  }
}


