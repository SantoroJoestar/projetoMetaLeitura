import { repositories } from '../../shared/container/repositories.js';
import { MarkAllNotificationsReadService } from '../services/MarkAllNotificationsReadService.js';
import { MarkAllNotificationsReadController } from '../controllers/MarkAllNotificationsReadController.js';

export function makeMarkAllNotificationsReadController() {
  const service = new MarkAllNotificationsReadService(
    repositories.notifications,
    repositories.users,
  );
  return new MarkAllNotificationsReadController(service);
}


