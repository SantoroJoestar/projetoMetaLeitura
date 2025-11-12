import { ReadingSessionsRepository } from './ReadingSessionsRepository.js';
import { InMemoryRepository } from '../../shared/repositories/InMemoryRepository.js';

export class InMemoryReadingSessionsRepository extends ReadingSessionsRepository {
  constructor() {
    super();
    this.baseRepository = new InMemoryRepository('readingSessions');
  }

  create(session) {
    return this.baseRepository.create(session);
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
    return this.baseRepository.findAll().filter((session) => session.userId === userId);
  }

  findByBookId(bookId) {
    return this.baseRepository.findAll().filter((session) => session.bookId === bookId);
  }
}


