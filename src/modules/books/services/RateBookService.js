import { AppError } from '../../../core/errors/AppError.js';
import { createId } from '../../../core/utils/idGenerator.js';
import { BookRating } from '../domain/BookRating.js';

function calculateAverage(ratings) {
  if (!ratings?.length) {
    return { averageRating: 0, ratingsCount: 0 };
  }

  const total = ratings.reduce((sum, item) => sum + item.rating, 0);
  return {
    averageRating: Number((total / ratings.length).toFixed(2)),
    ratingsCount: ratings.length,
  };
}

export class RateBookService {
  constructor(booksRepository, bookRatingsRepository, usersRepository) {
    this.booksRepository = booksRepository;
    this.bookRatingsRepository = bookRatingsRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, bookId, rating, review }) {
    const [book, user] = await Promise.all([
      this.booksRepository.findById(bookId),
      this.usersRepository.findById(userId),
    ]);

    if (!book || book.userId !== userId) {
      throw new AppError('Livro não encontrado na sua biblioteca.', { statusCode: 404 });
    }

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const existing = await this.bookRatingsRepository.findByBookAndUser(bookId, userId);

    const ratingEntity = new BookRating({
      id: existing?.id ?? createId(),
      userId,
      bookId,
      rating,
      review,
      createdAt: existing?.createdAt,
    });

    const saved = await this.bookRatingsRepository.upsert({
      id: ratingEntity.id,
      userId: ratingEntity.userId,
      bookId: ratingEntity.bookId,
      rating: ratingEntity.rating,
      review: ratingEntity.review,
      createdAt: ratingEntity.createdAt ?? new Date(),
      updatedAt: new Date(),
    });

    const allRatings = await this.bookRatingsRepository.findByBookId(bookId);
    const { averageRating, ratingsCount } = calculateAverage(allRatings);

    await this.booksRepository.update(bookId, {
      ...book,
      averageRating,
      ratingsCount,
    });

    return {
      rating: saved,
      averageRating,
      ratingsCount,
    };
  }
}


