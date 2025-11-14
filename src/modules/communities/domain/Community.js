import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const CommunityVisibility = Object.freeze({
  PUBLIC: 'public',
  PRIVATE: 'private',
});

export class Community extends BaseEntity {
  constructor({
    id,
    ownerId,
    name,
    description = '',
    coverUrl = null,
    visibility = CommunityVisibility.PUBLIC,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!ownerId) {
      throw new DomainError('Comunidade deve possuir um proprietário.');
    }

    if (!name || !name.trim()) {
      throw new DomainError('Comunidade deve possuir um nome.');
    }

    if (!Object.values(CommunityVisibility).includes(visibility)) {
      throw new DomainError('Visibilidade da comunidade é inválida.');
    }

    this.ownerId = ownerId;
    this.name = name.trim();
    this.description = description?.trim() ?? '';
    this.coverUrl = coverUrl;
    this.visibility = visibility;
  }
}

