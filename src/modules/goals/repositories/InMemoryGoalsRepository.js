import { GoalsRepository } from './GoalsRepository.js';
import { InMemoryRepository } from '../../shared/repositories/InMemoryRepository.js';
import { GoalStatus } from '../domain/Goal.js';

export class InMemoryGoalsRepository extends GoalsRepository {
  constructor() {
    super();
    this.baseRepository = new InMemoryRepository('goals');
  }

  create(goal) {
    return this.baseRepository.create(goal);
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

  findActiveByUser(userId) {
    return this.baseRepository
      .findAll()
      .filter((goal) => goal.userId === userId && goal.status === GoalStatus.ACTIVE);
  }

  findByTypeAndUser(type, userId) {
    return this.baseRepository.findAll().find((goal) => goal.userId === userId && goal.type === type) ?? null;
  }
}


