import { repositories } from '../../shared/container/repositories.js';
import { AuthenticateUserService } from '../services/AuthenticateUserService.js';
import { AuthenticateUserController } from '../controllers/AuthenticateUserController.js';

export function makeAuthenticateUserController() {
  const service = new AuthenticateUserService(repositories.users);
  return new AuthenticateUserController(service);
}


