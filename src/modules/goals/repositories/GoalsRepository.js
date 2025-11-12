import { Repository } from '../../../core/interfaces/Repository.js';

export class GoalsRepository extends Repository {
  findActiveByUser() {
    throw new Error('Método findActiveByUser não foi implementado.');
  }

  findByTypeAndUser() {
    throw new Error('Método findByTypeAndUser não foi implementado.');
  }

  findByUserId() {
    throw new Error('Método findByUserId não foi implementado.');
  }
}


