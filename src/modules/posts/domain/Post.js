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
    communityId = null,
    bookId = null,
    images = [],
    rating = null,
    containsSpoiler = false,
    repostOfPostId = null,
    likes = [],
    comments = [],
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    if (!userId) {
      throw new DomainError('Post deve estar associado a um usuário.');
    }

    if ((!content || !content.trim()) && !repostOfPostId) {
      throw new DomainError('Post não pode ser vazio.');
    }

    if (!Object.values(PostVisibility).includes(visibility)) {
      throw new DomainError('Visibilidade do post é inválida.');
    }

    if (rating !== null) {
      const numericRating = Number(rating);
      if (Number.isNaN(numericRating) || numericRating < 0 || numericRating > 5) {
        throw new DomainError('Avaliação inválida para o post.');
      }
    }

    if (communityId && visibility === PostVisibility.PUBLIC) {
      throw new DomainError('Posts em comunidade não podem ser públicos.');
    }

    if (!Array.isArray(images)) {
      throw new DomainError('Imagens devem ser uma lista.');
    }

    if (repostOfPostId && repostOfPostId === id) {
      throw new DomainError('Não é possível repostar o próprio post neste formato.');
    }

    this.userId = userId;
    this.content = content?.trim() ?? '';
    this.visibility = visibility;
    this.communityId = communityId;
    this.bookId = bookId;
    this.images = images.filter((url) => typeof url === 'string' && url.trim().length > 0);
    this.rating = rating !== null ? Number(rating) : null;
    this.containsSpoiler = Boolean(containsSpoiler);
    this.repostOfPostId = repostOfPostId;
    this.likes = Array.isArray(likes) ? likes : [];
    this.comments = Array.isArray(comments) ? comments : [];
  }
}


