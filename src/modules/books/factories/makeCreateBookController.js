import { repositories } from '../../shared/container/repositories.js';
import { CreateBookService } from '../services/CreateBookService.js';
import { CreateBookController } from '../controllers/CreateBookController.js';

export function makeCreateBookController() {
  const service = new CreateBookService(repositories.books, repositories.users);
  return new CreateBookController(service);
}


