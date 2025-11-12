import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

const DEFAULT_READING_PREFERENCES = Object.freeze({
  dailyMinutesTarget: 20,
  preferredMood: 'neutro',
  preferredFormats: ['físico'],
});

export class User extends BaseEntity {
  constructor({
    id,
    name,
    email,
    passwordHash,
    avatarUrl = null,
    preferredGenres = [],
    readingPreferences = {},
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({ name, email, passwordHash });

    this.name = name.trim();
    this.email = email.toLowerCase();
    this.passwordHash = passwordHash;
    this.avatarUrl = avatarUrl;
    this.preferredGenres = preferredGenres;
    this.readingPreferences = {
      ...DEFAULT_READING_PREFERENCES,
      ...readingPreferences,
    };
  }

  #validate({ name, email, passwordHash }) {
    if (!name || !name.trim()) {
      throw new DomainError('Usuário deve possuir um nome.');
    }

    if (!email || !email.trim()) {
      throw new DomainError('Usuário deve possuir um e-mail válido.');
    }

    if (!passwordHash) {
      throw new DomainError('Usuário deve possuir uma senha definida.');
    }
  }
}


