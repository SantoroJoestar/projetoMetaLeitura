import { BooksRepository } from './BooksRepository.js';
import { InMemoryRepository } from '../../shared/repositories/InMemoryRepository.js';

export class InMemoryBooksRepository extends BooksRepository {
  constructor() {
    super();
    this.baseRepository = new InMemoryRepository('books');
  }

  create(book) {
    return this.baseRepository.create(book);
  }

  findById(id) {
    return this.baseRepository.findById(id);
  }

  findAll() {
    return this.baseRepository.findAll();
  }

  update(id, updater) {
    return this.baseRepository.update(id, updater);
  }

  delete(id) {
    return this.baseRepository.delete(id);
  }

  findByUserId(userId) {
    return this.baseRepository.findAll().filter((book) => book.userId === userId);
  }
}


