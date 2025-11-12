import { AppError } from '../../../core/errors/AppError.js';
import { makeCreateNotificationService } from '../factories/makeCreateNotificationService.js';
import { NotificationType } from '../domain/Notification.js';

export class ListNotificationsService {
  constructor(notificationsRepository, usersRepository, readingSessionsRepository) {
    this.notificationsRepository = notificationsRepository;
    this.usersRepository = usersRepository;
    this.readingSessionsRepository = readingSessionsRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ userId, limit }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    await this.#maybeCreateReadingReminder(userId);

    return this.notificationsRepository.findByUserId(userId, { limit });
  }

  async #maybeCreateReadingReminder(userId) {
    const sessions = await this.readingSessionsRepository.findByUserId(userId);

    if (!sessions.length) {
      return;
    }

    const lastSession = sessions.reduce((latest, session) => {
      const date = new Date(session.startedAt ?? session.createdAt);
      if (!latest) return date;
      return date > latest ? date : latest;
    }, null);

    if (!lastSession) return;

    const now = new Date();
    const diffInDays = Math.floor((now - lastSession) / (1000 * 60 * 60 * 24));

    if (diffInDays < 2) {
      return;
    }

    const existingReminders = await this.notificationsRepository.findUnreadByUserId(userId);
    const alreadyReminded = existingReminders.some(
      (notification) =>
        notification.type === NotificationType.REMINDER &&
        notification.metadata?.category === 'reading' &&
        notification.metadata?.lastSessionDate === lastSession.toISOString(),
    );

    if (alreadyReminded) {
      return;
    }

    await this.createNotificationService.execute({
      userId,
      type: NotificationType.REMINDER,
      title: 'Hora de ler novamente!',
      message: 'Já faz alguns dias desde a sua última leitura. Que tal reservar um tempo hoje?',
      metadata: {
        category: 'reading',
        lastSessionDate: lastSession.toISOString(),
      },
    });
  }
}


