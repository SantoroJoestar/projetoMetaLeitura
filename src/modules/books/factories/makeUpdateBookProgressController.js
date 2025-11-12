import { repositories } from '../../shared/container/repositories.js';
import { UpdateBookProgressService } from '../services/UpdateBookProgressService.js';
import { UpdateBookProgressController } from '../controllers/UpdateBookProgressController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeUpdateBookProgressController() {
  const service = new UpdateBookProgressService(
    repositories.books,
    makeEvaluateBadgesService(),
  );
  return new UpdateBookProgressController(service);
}


