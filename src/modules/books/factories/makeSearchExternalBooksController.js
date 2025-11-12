import { SearchExternalBooksService } from '../services/SearchExternalBooksService.js';
import { SearchExternalBooksController } from '../controllers/SearchExternalBooksController.js';

export function makeSearchExternalBooksController() {
  const service = new SearchExternalBooksService();
  return new SearchExternalBooksController(service);
}


