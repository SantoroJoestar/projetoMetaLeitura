import { InMemoryUsersRepository } from '../repositories/InMemoryUsersRepository.js';
import { CreateUserService } from '../services/CreateUserService.js';
import { ListUsersService } from '../services/ListUsersService.js';
import { CreateUserController } from '../controllers/CreateUserController.js';
import { ListUsersController } from '../controllers/ListUsersController.js';

const usersRepository = new InMemoryUsersRepository();

export function makeCreateUserController() {
  const service = new CreateUserService(usersRepository);
  return new CreateUserController(service);
}

export function makeListUsersController() {
  const service = new ListUsersService(usersRepository);
  return new ListUsersController(service);
}

export { usersRepository };


