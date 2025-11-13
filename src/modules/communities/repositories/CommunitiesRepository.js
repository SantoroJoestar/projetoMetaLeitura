import { Repository } from '../../../core/interfaces/Repository.js';

export class CommunitiesRepository extends Repository {
  findByOwnerId() {
    throw new Error('Método findByOwnerId não foi implementado.');
  }

  findAll() {
    throw new Error('Método findAll não foi implementado.');
  }

  findManyByIds() {
    throw new Error('Método findManyByIds não foi implementado.');
  }

  searchByName() {
    throw new Error('Método searchByName não foi implementado.');
  }
}

