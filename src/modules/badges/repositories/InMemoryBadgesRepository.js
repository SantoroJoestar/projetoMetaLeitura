import { BadgesRepository } from './BadgesRepository.js';
import { InMemoryRepository } from '../../shared/repositories/InMemoryRepository.js';

export class InMemoryBadgesRepository extends BadgesRepository {
  constructor() {
    super();
    this.baseRepository = new InMemoryRepository('badges');
    this.usersBadges = new Map();
  }

  create(badge) {
    return this.baseRepository.create(badge);
  }

  findById(id) {
    return this.baseRepository.findById(id);
  }

  findAll() {
    return this.baseRepository.findAll();
  }

  update(id, updater) {
    return this.baseRepository.update(id, updater);
  }

  delete(id) {
    return this.baseRepository.delete(id);
  }

  findByCode(code) {
    return this.baseRepository.findAll().find((badge) => badge.code === code) ?? null;
  }

  unlockBadgeForUser(userId, badgeId) {
    if (!this.usersBadges.has(userId)) {
      this.usersBadges.set(userId, new Set());
    }

    this.usersBadges.get(userId).add(badgeId);
  }

  findUnlockedByUser(userId) {
    const unlockedIds = [...(this.usersBadges.get(userId) ?? [])];
    return unlockedIds.map((id) => this.findById(id)).filter(Boolean);
  }
}


