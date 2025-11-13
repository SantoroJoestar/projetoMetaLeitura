import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export class Community extends BaseEntity {
  constructor({ id, ownerId, name, description = '', coverUrl = null, createdAt, updatedAt } = {}) {
    super({ id, createdAt, updatedAt });

    if (!ownerId) {
      throw new DomainError('Comunidade deve possuir um proprietário.');
    }

    if (!name || !name.trim()) {
      throw new DomainError('Comunidade deve possuir um nome.');
    }

    this.ownerId = ownerId;
    this.name = name.trim();
    this.description = description?.trim() ?? '';
    this.coverUrl = coverUrl;
  }
}

