import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export class Friendship extends BaseEntity {
  constructor({ id, userId, friendId, createdAt, updatedAt } = {}) {
    super({ id, createdAt, updatedAt });

    if (!userId || !friendId) {
      throw new DomainError('Amizade deve conter usuários válidos.');
    }

    if (userId === friendId) {
      throw new DomainError('Não é possível adicionar a si mesmo como amigo.');
    }

    this.userId = userId;
    this.friendId = friendId;
  }
}


