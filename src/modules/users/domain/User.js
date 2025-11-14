import { BaseEntity } from '../../../core/entities/BaseEntity.js';
import { DomainError } from '../../../core/errors/DomainError.js';

export const UserRole = Object.freeze({
  USER: 'user',
  ADMIN: 'admin',
});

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
    role = UserRole.USER,
    createdAt,
    updatedAt,
  } = {}) {
    super({ id, createdAt, updatedAt });

    this.#validate({ name, email, passwordHash, role });

    this.name = name.trim();
    this.email = email.toLowerCase();
    this.passwordHash = passwordHash;
    this.avatarUrl = avatarUrl;
    this.preferredGenres = preferredGenres;
    this.readingPreferences = {
      ...DEFAULT_READING_PREFERENCES,
      ...readingPreferences,
    };
    this.role = role;
  }

  #validate({ name, email, passwordHash, role }) {
    if (!name || !name.trim()) {
      throw new DomainError('Usuário deve possuir um nome.');
    }

    if (!email || !email.trim()) {
      throw new DomainError('Usuário deve possuir um e-mail válido.');
    }

    if (!passwordHash) {
      throw new DomainError('Usuário deve possuir uma senha definida.');
    }

    if (!Object.values(UserRole).includes(role)) {
      throw new DomainError('Cargo de usuário inválido.');
    }
  }
}

