import { Repository } from '../../../core/interfaces/Repository.js';

export class SharedSessionInvitesRepository extends Repository {
  findByParticipant() {
    throw new Error('Método findByParticipant não foi implementado.');
  }

  findPendingBetween() {
    throw new Error('Método findPendingBetween não foi implementado.');
  }

  findByUsers() {
    throw new Error('Método findByUsers não foi implementado.');
  }
}


