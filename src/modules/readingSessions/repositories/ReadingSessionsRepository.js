import { Repository } from '../../../core/interfaces/Repository.js';

export class ReadingSessionsRepository extends Repository {
  findByUserId() {
    throw new Error('Método findByUserId não foi implementado.');
  }

  findByBookId() {
    throw new Error('Método findByBookId não foi implementado.');
  }
}


