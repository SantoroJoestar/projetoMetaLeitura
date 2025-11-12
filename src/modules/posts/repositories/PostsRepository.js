import { Repository } from '../../../core/interfaces/Repository.js';

export class PostsRepository extends Repository {
  findByVisibility() {
    throw new Error('Método findByVisibility não foi implementado.');
  }

  findByAuthors() {
    throw new Error('Método findByAuthors não foi implementado.');
  }
}


