import { AppError } from '../../../core/errors/AppError.js';

export class DeleteBookService {
  constructor(booksRepository, evaluateBadgesService) {
    this.booksRepository = booksRepository;
    this.evaluateBadgesService = evaluateBadgesService;
  }

  async execute({ userId, bookId }) {
    const book = await this.booksRepository.findById(bookId);

    if (!book || book.userId !== userId) {
      throw new AppError('Livro não encontrado.', { statusCode: 404 });
    }

    const removed = await this.booksRepository.delete(bookId);

    if (!removed) {
      throw new AppError('Não foi possível excluir o livro.', { statusCode: 500 });
    }

    if (this.evaluateBadgesService) {
      await this.evaluateBadgesService.execute(userId);
    }
  }
}


