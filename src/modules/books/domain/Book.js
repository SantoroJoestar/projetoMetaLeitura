import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const BookStatus = Object.freeze({
  PLANNED: 'planned',
  READING: 'reading',
  PAUSED: 'paused',
  COMPLETED: 'completed',
});

export class Book extends BaseEntity {
  constructor({
    id,
    userId,
    title,
    author,
    totalPages,
    currentPage = 0,
    genre = 'geral',
    language = 'pt-BR',
    coverUrl = null,
    status = BookStatus.PLANNED,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({ userId, title, author, totalPages, currentPage, status });

    this.userId = userId;
    this.title = title.trim();
    this.author = author.trim();
    this.totalPages = totalPages;
    this.currentPage = currentPage;
    this.genre = genre;
    this.language = language;
    this.coverUrl = coverUrl;
    this.status = status;
  }

  #validate({ userId, title, author, totalPages, currentPage, status }) {
    if (!userId) {
      throw new DomainError('Livro deve estar associado a um usuário.');
    }

    if (!title || !title.trim()) {
      throw new DomainError('Livro deve possuir um título.');
    }

    if (!author || !author.trim()) {
      throw new DomainError('Livro deve possuir um autor.');
    }

    if (!Number.isFinite(totalPages) || totalPages <= 0) {
      throw new DomainError('Livro deve possuir total de páginas maior que zero.');
    }

    if (!Number.isFinite(currentPage) || currentPage < 0 || currentPage > totalPages) {
      throw new DomainError('Página atual do livro é inválida.');
    }

    if (!Object.values(BookStatus).includes(status)) {
      throw new DomainError('Status do livro é inválido.');
    }
  }

  updateDetails({ title, author, totalPages, genre, language, coverUrl }) {
    const nextTitle = title?.trim();
    const nextAuthor = author?.trim();
    const nextTotalPages = Number(totalPages);

    if (nextTitle) {
      if (!nextTitle.length) {
        throw new DomainError('Livro deve possuir um título.');
      }
      this.title = nextTitle;
    }

    if (nextAuthor) {
      if (!nextAuthor.length) {
        throw new DomainError('Livro deve possuir um autor.');
      }
      this.author = nextAuthor;
    }

    if (Number.isFinite(nextTotalPages)) {
      if (nextTotalPages <= 0) {
        throw new DomainError('Livro deve possuir total de páginas maior que zero.');
      }
      if (nextTotalPages < this.currentPage) {
        throw new DomainError('Total de páginas não pode ser menor que o progresso atual.');
      }
      this.totalPages = nextTotalPages;
    }

    if (genre !== undefined) {
      this.genre = genre?.trim() ?? '';
    }

    if (language !== undefined) {
      this.language = language?.trim() ?? this.language;
    }

    if (coverUrl !== undefined) {
      this.coverUrl = coverUrl || null;
    }

    if (this.currentPage === this.totalPages) {
      this.status = BookStatus.COMPLETED;
    } else if (this.currentPage > 0) {
      this.status = BookStatus.READING;
    } else {
      this.status = BookStatus.PLANNED;
    }

    this.touch();
  }

  updateProgress(page) {
    if (page < 0 || page > this.totalPages) {
      throw new DomainError('Página informada é inválida.');
    }

    this.currentPage = page;
    this.touch();

    if (this.currentPage === this.totalPages) {
      this.status = BookStatus.COMPLETED;
    } else if (this.currentPage > 0) {
      this.status = BookStatus.READING;
    }
  }
}


