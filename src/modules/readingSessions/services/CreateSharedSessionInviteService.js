import { AppError } from '../../../core/errors/AppError.js';
import { SharedSessionInvite } from '../domain/SharedSessionInvite.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';
import { SharedSessionInviteStatus } from '../domain/SharedSessionInvite.js';

export class CreateSharedSessionInviteService {
  constructor(sharedSessionInvitesRepository, usersRepository, friendshipsRepository, booksRepository) {
    this.sharedSessionInvitesRepository = sharedSessionInvitesRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.booksRepository = booksRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ creatorId, participantId, bookId, durationMinutes, scheduledAt }) {
    if (creatorId === participantId) {
      throw new AppError('Convite deve ser enviado para outra pessoa.', { statusCode: 400 });
    }

    const [creator, participant, book] = await Promise.all([
      this.usersRepository.findById(creatorId),
      this.usersRepository.findById(participantId),
      this.booksRepository.findById(bookId),
    ]);

    if (!creator || !participant) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (!book || book.userId !== creatorId) {
      throw new AppError('Livro inválido para iniciar sessão compartilhada.', { statusCode: 400 });
    }

    const areFriends =
      (await this.friendshipsRepository.areFriends(creatorId, participantId)) ||
      (await this.friendshipsRepository.areFriends(participantId, creatorId));

    if (!areFriends) {
      throw new AppError('Apenas amigos podem ser convidados para uma sessão compartilhada.', {
        statusCode: 403,
      });
    }

    const existing = await this.sharedSessionInvitesRepository.findPendingBetween(
      creatorId,
      participantId,
    );

    if (existing) {
      throw new AppError('Já existe um convite pendente para este amigo.', { statusCode: 409 });
    }

    const invite = new SharedSessionInvite({
      creatorId,
      participantId,
      bookId,
      durationMinutes,
      scheduledAt,
      status: SharedSessionInviteStatus.PENDING,
    });

    const created = await this.sharedSessionInvitesRepository.create(invite);

    await this.createNotificationService.execute({
      userId: participantId,
      type: NotificationType.SHARED_SESSION_INVITE,
      title: 'Convite para sessão compartilhada',
      message: `${creator.name} convidou você para ler "${book.title}" juntos.`,
      metadata: {
        inviteId: created.id,
        bookId: book.id,
      },
    });

    return created;
  }
}


