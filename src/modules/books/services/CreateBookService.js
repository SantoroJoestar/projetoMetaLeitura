import { AppError } from '../../../core/errors/AppError.js';
import { Book } from '../domain/Book.js';

export class CreateBookService {
  constructor(booksRepository, usersRepository) {
    this.booksRepository = booksRepository;
    this.usersRepository = usersRepository;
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

    return this.booksRepository.create(book);
  }
}

