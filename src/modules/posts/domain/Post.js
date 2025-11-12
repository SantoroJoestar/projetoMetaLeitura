import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const PostVisibility = Object.freeze({
  FRIENDS: 'friends',
  PUBLIC: 'public',
});

export class Post extends BaseEntity {
  constructor({
    id,
    userId,
    content,
    visibility = PostVisibility.FRIENDS,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!userId) {
      throw new DomainError('Post deve estar associado a um usuário.');
    }

    if (!content || !content.trim()) {
      throw new DomainError('Post não pode ser vazio.');
    }

    if (!Object.values(PostVisibility).includes(visibility)) {
      throw new DomainError('Visibilidade do post é inválida.');
    }

    this.userId = userId;
    this.content = content.trim();
    this.visibility = visibility;
  }
}


