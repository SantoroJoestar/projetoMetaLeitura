import { repositories } from '../../shared/container/repositories.js';
import { ListBadgesService } from '../services/ListBadgesService.js';
import { ListBadgesController } from '../controllers/ListBadgesController.js';

export function makeListBadgesController() {
  const service = new ListBadgesService(repositories.badges);
  return new ListBadgesController(service);
}


