import { repositories } from '../../shared/container/repositories.js';
import { CreateBadgeService } from '../services/CreateBadgeService.js';
import { CreateBadgeController } from '../controllers/CreateBadgeController.js';

export function makeCreateBadgeController() {
  const service = new CreateBadgeService(repositories.badges);
  return new CreateBadgeController(service);
}


