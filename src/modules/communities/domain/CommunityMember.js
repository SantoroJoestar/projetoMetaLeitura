import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const CommunityMemberRole = Object.freeze({
  OWNER: 'owner',
  MODERATOR: 'moderator',
  MEMBER: 'member',
});

export class CommunityMember extends BaseEntity {
  constructor({ id, communityId, userId, role = CommunityMemberRole.MEMBER, createdAt, updatedAt } = {}) {
    super({ id, createdAt, updatedAt });

    if (!communityId) {
      throw new DomainError('Associação precisa de uma comunidade.');
    }

    if (!userId) {
      throw new DomainError('Associação precisa de um usuário.');
    }

    if (!Object.values(CommunityMemberRole).includes(role)) {
      throw new DomainError('Papel de membro inválido.');
    }

    this.communityId = communityId;
    this.userId = userId;
    this.role = role;
  }

  isOwner() {
    return this.role === CommunityMemberRole.OWNER;
  }
}

