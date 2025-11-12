import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { BooksRepository } from '../BooksRepository.js';

export class InMemoryBooksRepository extends BooksRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.userBooksIndex = new Map();
  }

  #getUserBooks(userId) {
    if (!this.userBooksIndex.has(userId)) {
      this.userBooksIndex.set(userId, new Set());
    }
    return this.userBooksIndex.get(userId);
  }

  create(book) {
    const created = this.store.create(book);
    this.#getUserBooks(book.userId).add(created.id);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, book) {
    const updated = this.store.update(id, book);
    return updated;
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.#getUserBooks(existing.userId).delete(id);
    return this.store.delete(id);
  }

  findByUserId(userId) {
    const userBookIds = Array.from(this.#getUserBooks(userId));
    return userBookIds.map((bookId) => this.store.findById(bookId)).filter(Boolean);
  }
}


