import { AppError } from '../../../core/errors/AppError.js';
import { Goal, GoalType } from '../domain/Goal.js';

export class CreateGoalService {
  constructor(goalsRepository, usersRepository) {
    this.goalsRepository = goalsRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, type, targetValue, startDate, endDate, metadata }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (!Object.values(GoalType).includes(type)) {
      throw new AppError('Tipo de meta inválido.', { statusCode: 400 });
    }

    const goal = new Goal({
      userId,
      type,
      targetValue,
      startDate,
      endDate,
      metadata,
    });

    return this.goalsRepository.create(goal);
  }
}

