import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { FriendshipsRepository } from '../FriendshipsRepository.js';

export class InMemoryFriendshipsRepository extends FriendshipsRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.friendshipsIndex = new Map();
  }

  #getSetForUser(userId) {
    if (!this.friendshipsIndex.has(userId)) {
      this.friendshipsIndex.set(userId, new Set());
    }
    return this.friendshipsIndex.get(userId);
  }

  create(friendship) {
    const created = this.store.create(friendship);
    this.#getSetForUser(created.userId).add(created.friendId);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, friendship) {
    return this.store.update(id, friendship);
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.#getSetForUser(existing.userId).delete(existing.friendId);
    return this.store.delete(id);
  }

  findFriendsByUserId(userId) {
    const friendsIds = Array.from(this.#getSetForUser(userId));
    return friendsIds.map((friendId) => ({
      userId,
      friendId,
    }));
  }

  areFriends(userId, friendId) {
    return this.#getSetForUser(userId).has(friendId);
  }

  removeFriendship(userId, friendId) {
    const allFriendships = this.store.findAll();
    let removed = false;

    for (const friendship of allFriendships) {
      const isMatch =
        (friendship.userId === userId && friendship.friendId === friendId) ||
        (friendship.userId === friendId && friendship.friendId === userId);

      if (isMatch) {
        this.store.delete(friendship.id);
        this.#getSetForUser(friendship.userId).delete(friendship.friendId);
        removed = true;
      }
    }

    return removed;
  }
}


