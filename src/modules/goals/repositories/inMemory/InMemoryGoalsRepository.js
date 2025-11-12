import { InMemoryRepository } from '../../../../core/repositories/InMemoryRepository.js';
import { GoalsRepository } from '../GoalsRepository.js';
import { GoalStatus } from '../../domain/Goal.js';

export class InMemoryGoalsRepository extends GoalsRepository {
  constructor() {
    super();
    this.store = new InMemoryRepository();
    this.userGoalIndex = new Map();
  }

  #getUserGoals(userId) {
    if (!this.userGoalIndex.has(userId)) {
      this.userGoalIndex.set(userId, new Set());
    }
    return this.userGoalIndex.get(userId);
  }

  create(goal) {
    const created = this.store.create(goal);
    this.#getUserGoals(goal.userId).add(created.id);
    return created;
  }

  findById(id) {
    return this.store.findById(id);
  }

  findAll() {
    return this.store.findAll();
  }

  update(id, goal) {
    const updated = this.store.update(id, goal);
    return updated;
  }

  delete(id) {
    const existing = this.store.findById(id);

    if (!existing) {
      return false;
    }

    this.#getUserGoals(existing.userId).delete(id);
    return this.store.delete(id);
  }

  findActiveByUser(userId) {
    return this.findByUserId(userId).filter((goal) => goal.status === GoalStatus.ACTIVE);
  }

  findByTypeAndUser(userId, type) {
    return this.findByUserId(userId).filter((goal) => goal.type === type);
  }

  findByUserId(userId) {
    const goalIds = Array.from(this.#getUserGoals(userId));
    return goalIds.map((goalId) => this.store.findById(goalId)).filter(Boolean);
  }
}


