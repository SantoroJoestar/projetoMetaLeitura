import { getCollection } from '../database/inMemoryDatabase.js';

export class InMemoryRepository {
  constructor(collectionName) {
    this.collectionName = collectionName;
    this.collection = getCollection(collectionName);
  }

  create(entity) {
    this.collection.push(entity);
    return entity;
  }

  findById(id) {
    return this.collection.find((item) => item.id === id) ?? null;
  }

  findAll() {
    return [...this.collection];
  }

  update(id, updater) {
    const index = this.collection.findIndex((item) => item.id === id);

    if (index === -1) {
      return null;
    }

    const current = this.collection[index];
    const updated = typeof updater === 'function' ? updater(current) : { ...current, ...updater };

    this.collection[index] = updated;

    return updated;
  }

  delete(id) {
    const index = this.collection.findIndex((item) => item.id === id);

    if (index === -1) {
      return null;
    }

    const [removed] = this.collection.splice(index, 1);
    return removed;
  }
}


