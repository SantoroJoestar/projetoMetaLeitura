import { AppError } from '../../../core/errors/AppError.js';

export class UnlockBadgeService {
  constructor(badgesRepository, usersRepository) {
    this.badgesRepository = badgesRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, badgeCode }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const badge = await this.badgesRepository.findByCode(badgeCode);

    if (!badge) {
      throw new AppError('Badge não encontrada.', { statusCode: 404 });
    }

    await this.badgesRepository.unlockBadgeForUser(userId, badge.id);

    return {
      userId,
      badge,
    };
  }
}

