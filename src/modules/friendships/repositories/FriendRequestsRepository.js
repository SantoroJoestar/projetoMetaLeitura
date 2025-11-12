import { Repository } from '../../../core/interfaces/Repository.js';

export class FriendRequestsRepository extends Repository {
  findPendingBetween() {
    throw new Error('Método findPendingBetween não foi implementado.');
  }

  findIncomingByUserId() {
    throw new Error('Método findIncomingByUserId não foi implementado.');
  }

  findOutgoingByUserId() {
    throw new Error('Método findOutgoingByUserId não foi implementado.');
  }

  updateStatus() {
    throw new Error('Método updateStatus não foi implementado.');
  }
}


