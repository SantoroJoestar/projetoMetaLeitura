import { AppError } from '../../../core/errors/AppError.js';
import { ReadingSession } from '../domain/ReadingSession.js';
import { Book, BookStatus } from '../../books/domain/Book.js';
import { Goal, GoalType, GoalStatus } from '../../goals/domain/Goal.js';

export class RegisterReadingSessionService {
  constructor(readingSessionsRepository, usersRepository, booksRepository, goalsRepository, badgesRepository) {
    this.readingSessionsRepository = readingSessionsRepository;
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
    this.goalsRepository = goalsRepository;
    this.badgesRepository = badgesRepository;
  }

  async execute(payload) {
    console.log('[RegisterReadingSessionService] payload recebido:', payload);

    const user = await this.usersRepository.findById(payload.userId);
    console.log('[RegisterReadingSessionService] usuário localizado?', Boolean(user));

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const bookData = await this.booksRepository.findById(payload.bookId);
    console.log('[RegisterReadingSessionService] livro localizado?', Boolean(bookData));

    if (!bookData) {
      throw new AppError('Livro não encontrado.', { statusCode: 404 });
    }

    const book = new Book(bookData);
    const session = new ReadingSession(payload);
    console.log('[RegisterReadingSessionService] sessão instanciada:', {
      id: session.id,
      userId: session.userId,
      bookId: session.bookId,
      pagesRead: session.pagesRead,
      durationMinutes: session.durationMinutes,
    });

    await this.readingSessionsRepository.create(session);
    console.log('[RegisterReadingSessionService] sessão persistida com sucesso:', session.id);

    if (session.pagesRead > 0) {
      const newPage = Math.min(book.currentPage + session.pagesRead, book.totalPages);
      book.updateProgress(newPage);
      await this.booksRepository.update(book.id, book);
      console.log('[RegisterReadingSessionService] progresso do livro atualizado:', {
        bookId: book.id,
        currentPage: book.currentPage,
        status: book.status,
      });
    }

    await this.#updateGoalsProgress(user.id, session, book);
    await this.#updateBadges(user.id, session, book);

    return session;
  }

  async #updateGoalsProgress(userId, session, book) {
    const goalsData = await this.goalsRepository.findActiveByUser(userId);
    console.log('[RegisterReadingSessionService] metas ativas carregadas:', goalsData.length);

    await Promise.all(
      goalsData.map(async (goalData) => {
        const goal = new Goal(goalData);

        switch (goal.type) {
          case GoalType.DAILY_MINUTES:
            goal.registerProgress(session.durationMinutes);
            break;
          case GoalType.WEEKLY_PAGES:
            goal.registerProgress(session.pagesRead);
            break;
          case GoalType.YEARLY_BOOKS:
            if (book.status === BookStatus.COMPLETED) {
              goal.registerProgress(1);
            }
            break;
          default:
            break;
        }

        if (goal.status !== GoalStatus.EXPIRED) {
          await this.goalsRepository.update(goal.id, goal);
        }
      }),
    );
  }

  async #updateBadges(userId, session, book) {
    const unlockedBadges = (await this.badgesRepository.findUnlockedByUser(userId)).map((badge) => badge.code);

    const unlockIfNeeded = async (badgeCode) => {
      if (!unlockedBadges.includes(badgeCode)) {
        try {
          const badge = await this.badgesRepository.findByCode(badgeCode);
          if (badge) {
            await this.badgesRepository.unlockBadgeForUser(userId, badge.id);
            unlockedBadges.push(badgeCode);
            console.log('[RegisterReadingSessionService] badge desbloqueada:', badgeCode);
          }
        } catch (error) {
          console.error('[RegisterReadingSessionService] erro ao desbloquear badge:', badgeCode, error);
        }
      }
    };

    const sessions = await this.readingSessionsRepository.findByUserId(userId);
    const totalSessions = sessions.length;
    if (totalSessions === 1) {
      await unlockIfNeeded('primeira-sessao');
    }

    const totalMinutes = sessions.reduce((sum, currentSession) => sum + currentSession.durationMinutes, 0);

    if (totalMinutes >= 30) {
      await unlockIfNeeded('meia-hora');
    }

    if (book.status === BookStatus.COMPLETED) {
      await unlockIfNeeded('primeiro-livro');
    }
  }
}


