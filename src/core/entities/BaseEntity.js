import { createId } from '../utils/idGenerator.js';

export class BaseEntity {
  constructor({ id, createdAt, updatedAt } = {}) {
    const now = new Date();

    this.id = id ?? createId();
    this.createdAt = createdAt ?? now;
    this.updatedAt = updatedAt ?? now;
  }

  touch() {
    this.updatedAt = new Date();
  }
}


