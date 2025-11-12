import { Repository } from '../../../core/interfaces/Repository.js';

export class FriendshipsRepository extends Repository {
  findFriendsByUserId() {
    throw new Error('Método findFriendsByUserId não foi implementado.');
  }

  areFriends() {
    throw new Error('Método areFriends não foi implementado.');
  }

  removeFriendship() {
    throw new Error('Método removeFriendship não foi implementado.');
  }
}


