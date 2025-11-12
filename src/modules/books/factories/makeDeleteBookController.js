import { repositories } from '../../shared/container/repositories.js';
import { DeleteBookService } from '../services/DeleteBookService.js';
import { DeleteBookController } from '../controllers/DeleteBookController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeDeleteBookController() {
  const service = new DeleteBookService(repositories.books, makeEvaluateBadgesService());
  return new DeleteBookController(service);
}


