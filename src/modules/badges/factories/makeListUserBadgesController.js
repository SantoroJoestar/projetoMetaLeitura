import { repositories } from '../../shared/container/repositories.js';
import { ListUserBadgesService } from '../services/ListUserBadgesService.js';
import { ListUserBadgesController } from '../controllers/ListUserBadgesController.js';

export function makeListUserBadgesController() {
  const service = new ListUserBadgesService(repositories.badges);
  return new ListUserBadgesController(service);
}


