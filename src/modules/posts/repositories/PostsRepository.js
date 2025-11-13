import { Repository } from '../../../core/interfaces/Repository.js';

export class PostsRepository extends Repository {
  findByVisibility() {
    throw new Error('Método findByVisibility não foi implementado.');
  }

  findByAuthors() {
    throw new Error('Método findByAuthors não foi implementado.');
  }

  findByCommunity() {
    throw new Error('Método findByCommunity não foi implementado.');
  }

  addComment() {
    throw new Error('Método addComment não foi implementado.');
  }

  removeComment() {
    throw new Error('Método removeComment não foi implementado.');
  }

  toggleLike() {
    throw new Error('Método toggleLike não foi implementado.');
  }
}


