import { Repository } from '../../../core/interfaces/Repository.js';

export class NotificationsRepository extends Repository {
  findUnreadByUserId() {
    throw new Error('Método findUnreadByUserId não foi implementado.');
  }

  findByUserId() {
    throw new Error('Método findByUserId não foi implementado.');
  }

  markAllAsRead() {
    throw new Error('Método markAllAsRead não foi implementado.');
  }
}


