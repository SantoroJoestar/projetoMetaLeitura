import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { BadgesRepository } from '../BadgesRepository.js';

export class InMemoryBadgesRepository extends BadgesRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.codeIndex = new Map();
    this.userUnlockedIndex = new Map();
  }

  #getUserUnlocked(userId) {
    if (!this.userUnlockedIndex.has(userId)) {
      this.userUnlockedIndex.set(userId, new Set());
    }

    return this.userUnlockedIndex.get(userId);
  }

  create(badge) {
    const created = this.store.create(badge);
    this.codeIndex.set(created.code, created.id);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, badge) {
    const updated = this.store.update(id, badge);

    if (updated) {
      this.codeIndex.set(updated.code, updated.id);
    }

    return updated;
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.codeIndex.delete(existing.code);
    return this.store.delete(id);
  }

  findByCode(code) {
    const id = this.codeIndex.get(code);
    return id ? this.store.findById(id) : null;
  }

  findUnlockedByUser(userId) {
    const badgeIds = Array.from(this.#getUserUnlocked(userId));
    return badgeIds.map((badgeId) => this.store.findById(badgeId)).filter(Boolean);
  }

  unlockBadgeForUser(userId, badgeId) {
    this.#getUserUnlocked(userId).add(badgeId);
  }
}


