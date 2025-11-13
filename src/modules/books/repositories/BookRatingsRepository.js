import { Repository } from '../../../core/interfaces/Repository.js';

export class BookRatingsRepository extends Repository {
  findByBookId() {
    throw new Error('Método findByBookId não foi implementado.');
  }

  findByBookAndUser() {
    throw new Error('Método findByBookAndUser não foi implementado.');
  }

  upsert() {
    throw new Error('Método upsert não foi implementado.');
  }

  delete() {
    throw new Error('Método delete não foi implementado.');
  }
}


