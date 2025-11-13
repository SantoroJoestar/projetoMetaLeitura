import { repositories } from '../../shared/container/repositories.js';
import { ListBookRatingsService } from '../services/ListBookRatingsService.js';
import { ListBookRatingsController } from '../controllers/ListBookRatingsController.js';

export function makeListBookRatingsController() {
  const service = new ListBookRatingsService(
    repositories.bookRatings,
    repositories.users,
  );

  return new ListBookRatingsController(service);
}


