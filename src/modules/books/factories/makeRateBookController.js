import { repositories } from '../../shared/container/repositories.js';
import { RateBookService } from '../services/RateBookService.js';
import { RateBookController } from '../controllers/RateBookController.js';

export function makeRateBookController() {
  const service = new RateBookService(
    repositories.books,
    repositories.bookRatings,
    repositories.users,
  );

  return new RateBookController(service);
}


