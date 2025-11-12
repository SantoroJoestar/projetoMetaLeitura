import { Repository } from '../../../core/interfaces/Repository.js';

export class BooksRepository extends Repository {
  findByUserId() {
    throw new Error('Método findByUserId não foi implementado.');
  }
}


