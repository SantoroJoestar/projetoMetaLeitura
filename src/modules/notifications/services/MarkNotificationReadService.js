import { AppError } from '../../../core/errors/AppError.js';
import { Notification } from '../domain/Notification.js';

export class MarkNotificationReadService {
  constructor(notificationsRepository) {
    this.notificationsRepository = notificationsRepository;
  }

  async execute({ userId, notificationId, read }) {
    const notificationData = await this.notificationsRepository.findById(notificationId);

    if (!notificationData || notificationData.userId !== userId) {
      throw new AppError('Notificação não encontrada.', { statusCode: 404 });
    }

    const notification = new Notification(notificationData);

    if (read) {
      notification.markAsRead();
    } else {
      notification.markAsUnread();
    }

    return this.notificationsRepository.update(notificationId, notification);
  }
}


