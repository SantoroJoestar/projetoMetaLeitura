import { repositories } from '../../shared/container/repositories.js';
import { ListNotificationsService } from '../services/ListNotificationsService.js';
import { ListNotificationsController } from '../controllers/ListNotificationsController.js';

export function makeListNotificationsController() {
  const service = new ListNotificationsService(
    repositories.notifications,
    repositories.users,
    repositories.readingSessions,
  );
  return new ListNotificationsController(service);
}


