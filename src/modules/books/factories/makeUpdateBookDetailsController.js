import { repositories } from '../../shared/container/repositories.js';
import { UpdateBookDetailsService } from '../services/UpdateBookDetailsService.js';
import { UpdateBookDetailsController } from '../controllers/UpdateBookDetailsController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeUpdateBookDetailsController() {
  const service = new UpdateBookDetailsService(
    repositories.books,
    repositories.users,
    makeEvaluateBadgesService(),
  );
  return new UpdateBookDetailsController(service);
}


