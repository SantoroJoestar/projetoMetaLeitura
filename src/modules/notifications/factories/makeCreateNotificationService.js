import { repositories } from '../../shared/container/repositories.js';
import { CreateNotificationService } from '../services/CreateNotificationService.js';

export function makeCreateNotificationService() {
  return new CreateNotificationService(repositories.notifications);
}


