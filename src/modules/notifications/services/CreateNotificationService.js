import { Notification } from '../domain/Notification.js';

export class CreateNotificationService {
  constructor(notificationsRepository) {
    this.notificationsRepository = notificationsRepository;
  }

  async execute(payload) {
    const notification = new Notification(payload);
    return this.notificationsRepository.create(notification);
  }
}


