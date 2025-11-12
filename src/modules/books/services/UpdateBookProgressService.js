import { AppError } from '../../../core/errors/AppError.js';

export class UpdateBookProgressService {
  constructor(booksRepository, evaluateBadgesService) {
    this.booksRepository = booksRepository;
    this.evaluateBadgesService = evaluateBadgesService;
  }

  async execute({ userId, bookId, page }) {
    const book = await this.booksRepository.findById(bookId);

    if (!book || book.userId !== userId) {
      throw new AppError('Livro não encontrado.', { statusCode: 404 });
    }

    book.updateProgress(page);

    const updated = await this.booksRepository.update(bookId, book);

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }

    return updated;
  }
}

