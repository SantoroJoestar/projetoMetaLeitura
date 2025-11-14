import { Repository } from '../../../core/interfaces/Repository.js';

export class CommunityInvitesRepository extends Repository {
  findPendingByInvitee() {
    throw new Error('Método findPendingByInvitee não foi implementado.');
  }

  findPendingByCommunity() {
    throw new Error('Método findPendingByCommunity não foi implementado.');
  }

  findByCommunityAndInvitee() {
    throw new Error('Método findByCommunityAndInvitee não foi implementado.');
  }
}
