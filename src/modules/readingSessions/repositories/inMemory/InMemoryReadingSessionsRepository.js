import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { ReadingSessionsRepository } from '../ReadingSessionsRepository.js';

export class InMemoryReadingSessionsRepository extends ReadingSessionsRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.userSessionsIndex = new Map();
    this.bookSessionsIndex = new Map();
  }

  #getIndex(indexMap, key) {
    if (!indexMap.has(key)) {
      indexMap.set(key, new Set());
    }
    return indexMap.get(key);
  }

  create(session) {
    const created = this.store.create(session);
    this.#getIndex(this.userSessionsIndex, session.userId).add(created.id);
    this.#getIndex(this.bookSessionsIndex, session.bookId).add(created.id);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, session) {
    const updated = this.store.update(id, session);
    return updated;
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.#getIndex(this.userSessionsIndex, existing.userId).delete(id);
    this.#getIndex(this.bookSessionsIndex, existing.bookId).delete(id);
    return this.store.delete(id);
  }

  findByUserId(userId) {
    const sessionIds = Array.from(this.#getIndex(this.userSessionsIndex, userId));
    return sessionIds.map((sessionId) => this.store.findById(sessionId)).filter(Boolean);
  }

  findByBookId(bookId) {
    const sessionIds = Array.from(this.#getIndex(this.bookSessionsIndex, bookId));
    return sessionIds.map((sessionId) => this.store.findById(sessionId)).filter(Boolean);
  }
}


