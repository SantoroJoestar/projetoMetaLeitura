import { AppError } from '../../../core/errors/AppError.js';

export class RegisterGoalProgressService {
  constructor(goalsRepository) {
    this.goalsRepository = goalsRepository;
  }

  async execute({ goalId, value }) {
    const goal = this.goalsRepository.findById(goalId);

    if (!goal) {
      throw new AppError('Meta não encontrada.', { statusCode: 404 });
    }

    goal.registerProgress(value);

    this.goalsRepository.update(goalId, goal);

    return goal;
  }
}


