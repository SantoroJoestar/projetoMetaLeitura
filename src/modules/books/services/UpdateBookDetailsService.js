import { AppError } from '../../../core/errors/AppError.js';
import { Book } from '../domain/Book.js';

export class UpdateBookDetailsService {
  constructor(booksRepository, usersRepository, evaluateBadgesService) {
    this.booksRepository = booksRepository;
    this.usersRepository = usersRepository;
    this.evaluateBadgesService = evaluateBadgesService;
  }

  async execute({ userId, bookId, payload }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const existingBook = await this.booksRepository.findById(bookId);

    if (!existingBook || existingBook.userId !== userId) {
      throw new AppError('Livro não encontrado para o usuário informado.', { statusCode: 404 });
    }

    const book = new Book(existingBook);

    book.updateDetails({
      title: payload.title ?? existingBook.title,
      author: payload.author ?? existingBook.author,
      totalPages: payload.totalPages ?? existingBook.totalPages,
      genre: payload.genre ?? existingBook.genre,
      language: payload.language ?? existingBook.language,
      coverUrl: payload.coverUrl ?? existingBook.coverUrl,
    });

    const updated = await this.booksRepository.update(bookId, book);

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }

    return updated;
  }
}


