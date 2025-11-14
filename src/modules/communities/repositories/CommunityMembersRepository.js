import { Repository } from '../../../core/interfaces/Repository.js';

export class CommunityMembersRepository extends Repository {
  findByCommunityId() {
    throw new Error('Método findByCommunityId não foi implementado.');
  }

  findByUserId() {
    throw new Error('Método findByUserId não foi implementado.');
  }

  findByCommunityAndUser() {
    throw new Error('Método findByCommunityAndUser não foi implementado.');
  }

  isMember() {
    throw new Error('Método isMember não foi implementado.');
  }

  update() {
    throw new Error('Método update não foi implementado.');
  }

  deleteByCommunityAndUser() {
    throw new Error('Método deleteByCommunityAndUser não foi implementado.');
  }
}
