import { repositories } from '../../shared/container/repositories.js';
import { ListUserReadingSessionsService } from '../services/ListUserReadingSessionsService.js';
import { ListUserReadingSessionsController } from '../controllers/ListUserReadingSessionsController.js';

export function makeListUserReadingSessionsController() {
  const service = new ListUserReadingSessionsService(repositories.readingSessions);
  return new ListUserReadingSessionsController(service);
}


