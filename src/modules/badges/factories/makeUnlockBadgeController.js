import { repositories } from '../../shared/container/repositories.js';
import { UnlockBadgeService } from '../services/UnlockBadgeService.js';
import { UnlockBadgeController } from '../controllers/UnlockBadgeController.js';

export function makeUnlockBadgeController() {
  const service = new UnlockBadgeService(repositories.badges, repositories.users);
  return new UnlockBadgeController(service);
}


