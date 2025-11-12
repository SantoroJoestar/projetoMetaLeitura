import { repositories } from '../../shared/container/repositories.js';
import { CreateGoalService } from '../services/CreateGoalService.js';
import { CreateGoalController } from '../controllers/CreateGoalController.js';

export function makeCreateGoalController() {
  const service = new CreateGoalService(repositories.goals, repositories.users);
  return new CreateGoalController(service);
}


