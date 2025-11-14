import { AppError } from '../../../core/errors/AppError.js';
import { Book, BookStatus } from '../../books/domain/Book.js';
import { Goal, GoalType } from '../../goals/domain/Goal.js';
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
    console.log('[CreateReadingSessionService] payload recebido:', {
      userId,
      bookId,
      durationMinutes,
      pagesRead,
      mood,
      pageAfterSession,
      startedAt,
      endedAt,
    });

    const user = await this.usersRepository.findById(userId);
    console.log('[CreateReadingSessionService] usuário localizado?', Boolean(user));

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const bookData = await this.booksRepository.findById(bookId);
    console.log('[CreateReadingSessionService] livro localizado?', Boolean(bookData));

    if (!bookData || bookData.userId !== userId) {
      throw new AppError('Livro não encontrado para o usuário informado.', { statusCode: 404 });
    }

    const book = new Book(bookData);

    const durationValue = Number(durationMinutes);
    const pagesValue = Number(pagesRead);
    const targetPageValue =
      pageAfterSession != null && pageAfterSession !== ''
        ? Number(pageAfterSession)
        : book.currentPage + pagesValue;

    if (!Number.isFinite(durationValue) || durationValue <= 0) {
      throw new AppError('Duração da sessão deve ser maior que zero.', { statusCode: 422 });
    }

    if (!Number.isFinite(pagesValue) || pagesValue < 0) {
      throw new AppError('Quantidade de páginas lidas é inválida.', { statusCode: 422 });
    }

    if (!Number.isFinite(targetPageValue) || targetPageValue < 0) {
      throw new AppError('Página final informada é inválida.', { statusCode: 422 });
    }

    const previousStatus = book.status;
    const targetPage = targetPageValue;

    book.updateProgress(targetPage);

    const session = new ReadingSession({
      userId,
      bookId,
      durationMinutes: durationValue,
      pagesRead: pagesValue,
      pageAfterSession: targetPage,
      mood,
      notes,
      startedAt,
      endedAt,
    });

    console.log('[CreateReadingSessionService] sessão instanciada:', {
      id: session.id,
      pagesRead: session.pagesRead,
      durationMinutes: session.durationMinutes,
    });

    const createdSession = await this.readingSessionsRepository.create(session);
    console.log('[CreateReadingSessionService] sessão persistida:', createdSession?.id ?? session.id);

    const updatedBook = await this.booksRepository.update(bookId, book);
    console.log('[CreateReadingSessionService] livro atualizado:', {
      bookId: updatedBook?.id ?? book.id,
      currentPage: updatedBook?.currentPage ?? book.currentPage,
      status: updatedBook?.status ?? book.status,
    });

    const goalsProgress = await this.#updateGoals(userId, {
      durationMinutes,
      pagesRead,
      bookCompleted: previousStatus !== BookStatus.COMPLETED && book.status === BookStatus.COMPLETED,
    });

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }

    return {
      session: createdSession,
      book: updatedBook,
      goalsUpdated: goalsProgress,
    };
  }

  async #updateGoals(userId, payload) {
    const { bookCompleted } = payload;
    const activeGoalsData = await this.goalsRepository.findActiveByUser(userId);
    console.log('[CreateReadingSessionService] metas ativas carregadas:', activeGoalsData.length);

    const activeGoals = activeGoalsData.map((goal) => new Goal(goal));
    const updatedGoals = [];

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
        updatedGoals.push({ goalId: goal.id, progress });
      }
    }

    return updatedGoals;
  }
}


