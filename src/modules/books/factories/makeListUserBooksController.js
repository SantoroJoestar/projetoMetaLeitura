import { repositories } from '../../shared/container/repositories.js';
import { ListUserBooksService } from '../services/ListUserBooksService.js';
import { ListUserBooksController } from '../controllers/ListUserBooksController.js';

export function makeListUserBooksController() {
  const service = new ListUserBooksService(repositories.books);
  return new ListUserBooksController(service);
}


