import { AppError } from '../../../core/errors/AppError.js';
import { ReadingSession } from '../domain/ReadingSession.js';
import { BookStatus } from '../../books/domain/Book.js';
import { GoalType, GoalStatus } from '../../goals/domain/Goal.js';

export class RegisterReadingSessionService {
  constructor(readingSessionsRepository, usersRepository, booksRepository, goalsRepository, badgesRepository) {
    this.readingSessionsRepository = readingSessionsRepository;
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
    this.goalsRepository = goalsRepository;
    this.badgesRepository = badgesRepository;
  }

  async execute(payload) {
    const user = this.usersRepository.findById(payload.userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const book = this.booksRepository.findById(payload.bookId);

    if (!book) {
      throw new AppError('Livro não encontrado.', { statusCode: 404 });
    }

    const session = new ReadingSession(payload);

    this.readingSessionsRepository.create(session);

    if (session.pagesRead > 0) {
      const newPage = Math.min(book.currentPage + session.pagesRead, book.totalPages);
      book.updateProgress(newPage);
      this.booksRepository.update(book.id, book);
    }

    this.#updateGoalsProgress(user.id, session, book);
    this.#updateBadges(user.id, session, book);

    return session;
  }

  #updateGoalsProgress(userId, session, book) {
    const goals = this.goalsRepository.findActiveByUser(userId);

    goals.forEach((goal) => {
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
        this.goalsRepository.update(goal.id, goal);
      }
    });
  }

  #updateBadges(userId, session, book) {
    const unlockedBadges = this.badgesRepository.findUnlockedByUser(userId).map((badge) => badge.code);

    const unlockIfNeeded = (badgeCode) => {
      if (!unlockedBadges.includes(badgeCode)) {
        const badge = this.badgesRepository.findByCode(badgeCode);
        if (badge) {
          this.badgesRepository.unlockBadgeForUser(userId, badge.id);
          unlockedBadges.push(badgeCode);
        }
      }
    };

    const totalSessions = this.readingSessionsRepository.findByUserId(userId).length;
    if (totalSessions === 1) {
      unlockIfNeeded('primeira-sessao');
    }

    const totalMinutes = this.readingSessionsRepository
      .findByUserId(userId)
      .reduce((sum, currentSession) => sum + currentSession.durationMinutes, 0);

    if (totalMinutes >= 30) {
      unlockIfNeeded('meia-hora');
    }

    if (book.status === BookStatus.COMPLETED) {
      unlockIfNeeded('primeiro-livro');
    }
  }
}


