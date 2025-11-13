import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export class BookRating extends BaseEntity {
  constructor({ id, bookId, userId, rating, review = '', createdAt, updatedAt } = {}) {
    super({ id, createdAt, updatedAt });

    if (!bookId) {
      throw new DomainError('Avaliação deve estar associada a um livro.');
    }

    if (!userId) {
      throw new DomainError('Avaliação deve estar associada a um usuário.');
    }

    if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
      throw new DomainError('Avaliação do livro deve estar entre 0 e 5.');
    }

    this.bookId = bookId;
    this.userId = userId;
    this.rating = Number(rating);
    this.review = review?.trim() ?? '';
  }
}


