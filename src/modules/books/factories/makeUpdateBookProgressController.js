import { repositories } from '../../shared/container/repositories.js';
import { UpdateBookProgressService } from '../services/UpdateBookProgressService.js';
import { UpdateBookProgressController } from '../controllers/UpdateBookProgressController.js';

export function makeUpdateBookProgressController() {
  const service = new UpdateBookProgressService(repositories.books);
  return new UpdateBookProgressController(service);
}


