import { InMemoryGoalsRepository } from '../repositories/InMemoryGoalsRepository.js';
import { CreateGoalService } from '../services/CreateGoalService.js';
import { ListGoalsByUserService } from '../services/ListGoalsByUserService.js';
import { RegisterGoalProgressService } from '../services/RegisterGoalProgressService.js';
import { CreateGoalController } from '../controllers/CreateGoalController.js';
import { ListGoalsByUserController } from '../controllers/ListGoalsByUserController.js';
import { RegisterGoalProgressController } from '../controllers/RegisterGoalProgressController.js';
import { usersRepository } from '../../users/factories/index.js';

const goalsRepository = new InMemoryGoalsRepository();

export function makeCreateGoalController() {
  const service = new CreateGoalService(goalsRepository, usersRepository);
  return new CreateGoalController(service);
}

export function makeListGoalsByUserController() {
  const service = new ListGoalsByUserService(goalsRepository);
  return new ListGoalsByUserController(service);
}

export function makeRegisterGoalProgressController() {
  const service = new RegisterGoalProgressService(goalsRepository);
  return new RegisterGoalProgressController(service);
}

export { goalsRepository };


