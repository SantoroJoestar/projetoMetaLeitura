import { Repository } from '../../../core/interfaces/Repository.js';

export class BadgesRepository extends Repository {
  findByCode() {
    throw new Error('Método findByCode não foi implementado.');
  }

  findUnlockedByUser() {
    throw new Error('Método findUnlockedByUser não foi implementado.');
  }

  unlockBadgeForUser() {
    throw new Error('Método unlockBadgeForUser não foi implementado.');
  }
}


