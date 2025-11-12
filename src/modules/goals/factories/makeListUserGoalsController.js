import { repositories } from '../../shared/container/repositories.js';
import { ListUserGoalsService } from '../services/ListUserGoalsService.js';
import { ListUserGoalsController } from '../controllers/ListUserGoalsController.js';

export function makeListUserGoalsController() {
  const service = new ListUserGoalsService(repositories.goals);
  return new ListUserGoalsController(service);
}


