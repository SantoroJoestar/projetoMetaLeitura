import { AppError } from '../../../core/errors/AppError.js';

export class MarkAllNotificationsReadService {
  constructor(notificationsRepository, usersRepository) {
    this.notificationsRepository = notificationsRepository;
    this.usersRepository = usersRepository;
  }

  async execute(userId) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    await this.notificationsRepository.markAllAsRead(userId);
  }
}


