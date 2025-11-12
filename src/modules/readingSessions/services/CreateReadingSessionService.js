import { AppError } from '../../../core/errors/AppError.js';
import { BookStatus } from '../../books/domain/Book.js';
import { GoalType } from '../../goals/domain/Goal.js';
import { ReadingSession } from '../domain/ReadingSession.js';

const goalProgressStrategies = {
  [GoalType.DAILY_MINUTES]: ({ durationMinutes }) => durationMinutes,
  [GoalType.WEEKLY_PAGES]: ({ pagesRead }) => pagesRead,
  [GoalType.YEARLY_BOOKS]: ({ bookCompleted }) => (bookCompleted ? 1 : 0),
};

export class CreateReadingSessionService {
  constructor(
    readingSessionsRepository,
    booksRepository,
    usersRepository,
    goalsRepository,
    evaluateBadgesService,
  ) {
    this.readingSessionsRepository = readingSessionsRepository;
    this.booksRepository = booksRepository;
    this.usersRepository = usersRepository;
    this.goalsRepository = goalsRepository;
    this.evaluateBadgesService = evaluateBadgesService;
  }

  async execute({
    userId,
    bookId,
    durationMinutes,
    pagesRead,
    mood,
    notes,
    startedAt,
    endedAt,
    pageAfterSession,
  }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const book = await this.booksRepository.findById(bookId);

    if (!book || book.userId !== userId) {
      throw new AppError('Livro não encontrado para o usuário informado.', { statusCode: 404 });
    }

    const previousStatus = book.status;
    const targetPage = pageAfterSession ?? book.currentPage + pagesRead;

    book.updateProgress(targetPage);

    const session = new ReadingSession({
      userId,
      bookId,
      durationMinutes,
      pagesRead,
      mood,
      notes,
      startedAt,
      endedAt,
    });

    const createdSession = await this.readingSessionsRepository.create(session);
    await this.booksRepository.update(bookId, book);

    await this.#updateGoals(userId, {
      durationMinutes,
      pagesRead,
      bookCompleted: previousStatus !== BookStatus.COMPLETED && book.status === BookStatus.COMPLETED,
    });

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }

    return createdSession;
  }

  async #updateGoals(userId, payload) {
    const { bookCompleted } = payload;
    const activeGoals = await this.goalsRepository.findActiveByUser(userId);

    for (const goal of activeGoals) {
      const strategy = goalProgressStrategies[goal.type];

      if (!strategy) {
        continue;
      }

      if (goal.type === GoalType.YEARLY_BOOKS && !bookCompleted) {
        continue;
      }

      const progress = strategy(payload);

      if (progress > 0) {
        goal.registerProgress(progress);
        await this.goalsRepository.update(goal.id, goal);
      }
    }
  }
}


