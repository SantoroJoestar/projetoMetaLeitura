import { AppError } from '../../../core/errors/AppError.js';
import { SharedSessionInvite, SharedSessionInviteStatus } from '../domain/SharedSessionInvite.js';

export class CompleteSharedSessionService {
  constructor(sharedSessionInvitesRepository, createReadingSessionService, booksRepository) {
    this.sharedSessionInvitesRepository = sharedSessionInvitesRepository;
    this.createReadingSessionService = createReadingSessionService;
    this.booksRepository = booksRepository;
  }

  async execute({ inviteId, userId, pagesRead = 0, notes = '', mood = 'neutro' }) {
    const inviteData = await this.sharedSessionInvitesRepository.findById(inviteId);

    if (!inviteData) {
      throw new AppError('Convite não encontrado.', { statusCode: 404 });
    }

    if (
      inviteData.creatorId !== userId &&
      inviteData.participantId !== userId
    ) {
      throw new AppError('Você não faz parte desta sessão.', { statusCode: 403 });
    }

    if (inviteData.status !== SharedSessionInviteStatus.ACCEPTED) {
      throw new AppError('Sessão compartilhada ainda não foi aceita.', { statusCode: 409 });
    }

    const invite = new SharedSessionInvite(inviteData);

    const book = await this.booksRepository.findById(invite.bookId);

    if (!book) {
      throw new AppError('Livro relacionado à sessão não encontrado.', { statusCode: 404 });
    }

    const sessionPayload = {
      bookId: invite.bookId,
      durationMinutes: invite.durationMinutes,
      pagesRead,
      mood,
      notes,
    };

    await Promise.all([
      this.createReadingSessionService.execute({
        userId: invite.creatorId,
        ...sessionPayload,
      }),
      this.createReadingSessionService.execute({
        userId: invite.participantId,
        ...sessionPayload,
      }),
    ]);

    invite.complete();
    await this.sharedSessionInvitesRepository.update(inviteId, invite);

    return invite;
  }
}


