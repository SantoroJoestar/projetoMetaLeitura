import { repositories } from '../../shared/container/repositories.js';
import { ListUsersService } from '../services/ListUsersService.js';
import { ListUsersController } from '../controllers/ListUsersController.js';

export function makeListUsersController() {
  const service = new ListUsersService(repositories.users);
  return new ListUsersController(service);
}


