import { InMemoryBooksRepository } from '../repositories/InMemoryBooksRepository.js';
import { CreateBookService } from '../services/CreateBookService.js';
import { UpdateBookProgressService } from '../services/UpdateBookProgressService.js';
import { ListBooksByUserService } from '../services/ListBooksByUserService.js';
import { CreateBookController } from '../controllers/CreateBookController.js';
import { UpdateBookProgressController } from '../controllers/UpdateBookProgressController.js';
import { ListBooksByUserController } from '../controllers/ListBooksByUserController.js';
import { usersRepository } from '../../users/factories/index.js';

const booksRepository = new InMemoryBooksRepository();

export function makeCreateBookController() {
  const service = new CreateBookService(booksRepository, usersRepository);
  return new CreateBookController(service);
}

export function makeUpdateBookProgressController() {
  const service = new UpdateBookProgressService(booksRepository);
  return new UpdateBookProgressController(service);
}

export function makeListBooksByUserController() {
  const service = new ListBooksByUserService(booksRepository);
  return new ListBooksByUserController(service);
}

export { booksRepository };


