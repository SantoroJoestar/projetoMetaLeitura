import { AppError } from '../../../core/errors/AppError.js';

export class UpdateBookProgressService {
  constructor(booksRepository) {
    this.booksRepository = booksRepository;
  }

  async execute({ bookId, page }) {
    const book = await this.booksRepository.findById(bookId);

    if (!book) {
      throw new AppError('Livro não encontrado.', { statusCode: 404 });
    }

    book.updateProgress(page);

    return this.booksRepository.update(bookId, book);
  }
}

