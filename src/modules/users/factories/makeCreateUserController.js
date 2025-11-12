import { repositories } from '../../shared/container/repositories.js';
import { CreateUserService } from '../services/CreateUserService.js';
import { CreateUserController } from '../controllers/CreateUserController.js';

export function makeCreateUserController() {
  const service = new CreateUserService(repositories.users);
  return new CreateUserController(service);
}


