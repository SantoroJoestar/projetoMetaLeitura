import { AppError } from '../../../core/errors/AppError.js';
import { Book } from '../domain/Book.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class CreateBookService {
  constructor(booksRepository, usersRepository, evaluateBadgesService) {
    this.booksRepository = booksRepository;
    this.usersRepository = usersRepository;
    this.evaluateBadgesService = evaluateBadgesService;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ userId, title, author, totalPages, genre, language, coverUrl }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const book = new Book({
      userId,
      title,
      author,
      totalPages,
      genre,
      language,
      coverUrl,
    });

    const created = await this.booksRepository.create(book);

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }

    await this.createNotificationService.execute({
      userId,
      type: NotificationType.BOOK_ADDED,
      title: 'Novo livro na sua biblioteca',
      message: `"${created.title}" foi adicionado com sucesso.`,
      metadata: { bookId: created.id },
    });

    return created;
  }
}

