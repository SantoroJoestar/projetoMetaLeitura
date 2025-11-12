import { repositories } from '../../shared/container/repositories.js';
import { RegisterUserService } from '../services/RegisterUserService.js';
import { RegisterUserController } from '../controllers/RegisterUserController.js';

export function makeRegisterUserController() {
  const service = new RegisterUserService(repositories.users);
  return new RegisterUserController(service);
}


