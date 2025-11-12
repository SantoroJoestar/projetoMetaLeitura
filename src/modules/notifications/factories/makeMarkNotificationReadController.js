import { repositories } from '../../shared/container/repositories.js';
import { MarkNotificationReadService } from '../services/MarkNotificationReadService.js';
import { MarkNotificationReadController } from '../controllers/MarkNotificationReadController.js';

export function makeMarkNotificationReadController() {
  const service = new MarkNotificationReadService(repositories.notifications);
  return new MarkNotificationReadController(service);
}


