import { Repository } from '../interfaces/Repository.js';

export class InMemoryRepository extends Repository {
  constructor() {
    super();
    this.items = new Map();
  }

  create(entity) {
    this.items.set(entity.id, entity);
    return entity;
  }

  findById(id) {
    return this.items.get(id) ?? null;
  }

  findAll() {
    return Array.from(this.items.values());
  }

  update(id, entity) {
    if (!this.items.has(id)) {
      return null;
    }

    this.items.set(id, entity);
    return entity;
  }

  delete(id) {
    return this.items.delete(id);
  }
}


