import { repositories } from '../../shared/container/repositories.js';
import { CreateBookService } from '../services/CreateBookService.js';
import { CreateBookController } from '../controllers/CreateBookController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeCreateBookController() {
  const service = new CreateBookService(
    repositories.books,
    repositories.users,
    makeEvaluateBadgesService(),
  );
  return new CreateBookController(service);
}


