import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { UsersRepository } from '../UsersRepository.js';

export class InMemoryUsersRepository extends UsersRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.emailIndex = new Map();
  }

  create(user) {
    const created = this.store.create(user);
    this.emailIndex.set(created.email, created.id);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, user) {
    const updated = this.store.update(id, user);

    if (updated) {
      this.emailIndex.set(updated.email, updated.id);
    }

    return updated;
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.emailIndex.delete(existing.email);
    return this.store.delete(id);
  }

  findByEmail(email) {
    const id = this.emailIndex.get(email.toLowerCase());
    return id ? this.store.findById(id) : null;
  }
}


