import { AppError } from '../../../core/errors/AppError.js';
import { SharedSessionInvite, SharedSessionInviteStatus } from '../domain/SharedSessionInvite.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class RespondSharedSessionInviteService {
  constructor(sharedSessionInvitesRepository, usersRepository, booksRepository) {
    this.sharedSessionInvitesRepository = sharedSessionInvitesRepository;
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ userId, inviteId, action }) {
    const inviteData = await this.sharedSessionInvitesRepository.findById(inviteId);

    if (!inviteData) {
      throw new AppError('Convite não encontrado.', { statusCode: 404 });
    }

    if (inviteData.participantId !== userId) {
      throw new AppError('Você não pode responder a este convite.', { statusCode: 403 });
    }

    if (inviteData.status !== SharedSessionInviteStatus.PENDING) {
      throw new AppError('Convite já respondido.', { statusCode: 409 });
    }

    const invite = new SharedSessionInvite(inviteData);

    if (action === 'accept') {
      invite.accept();
    } else if (action === 'decline') {
      invite.decline();
    } else {
      throw new AppError('Ação de convite inválida.', { statusCode: 400 });
    }

    const updated = await this.sharedSessionInvitesRepository.update(inviteId, invite);

    const [creator, participant, book] = await Promise.all([
      this.usersRepository.findById(invite.creatorId),
      this.usersRepository.findById(invite.participantId),
      this.booksRepository.findById(invite.bookId),
    ]);

    if (creator && participant) {
      await this.createNotificationService.execute({
        userId: creator.id,
        type: NotificationType.SHARED_SESSION_INVITE,
        title:
          action === 'accept'
            ? 'Convite para sessão aceito'
            : 'Convite para sessão recusado',
        message:
          action === 'accept'
            ? `${participant.name} topou ler "${book?.title ?? 'um livro'}" com você!`
            : `${participant.name} não poderá participar desta sessão.`,
        metadata: { inviteId },
      });
    }

    return updated;
  }
}


