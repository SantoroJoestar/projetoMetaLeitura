import { BookStatus } from '../../books/domain/Book.js';

export class GetReadingStatsService {
  constructor(readingSessionsRepository, booksRepository) {
    this.readingSessionsRepository = readingSessionsRepository;
    this.booksRepository = booksRepository;
  }

  async execute(userId) {
    const sessions = this.readingSessionsRepository.findByUserId(userId);
    const books = this.booksRepository.findByUserId(userId);

    const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0);
    const totalPages = sessions.reduce((sum, session) => sum + session.pagesRead, 0);
    const totalSessions = sessions.length;

    const booksByGenre = books.reduce((acc, book) => {
      acc[book.genre] = (acc[book.genre] ?? 0) + 1;
      return acc;
    }, {});

    const mostReadGenre = Object.entries(booksByGenre).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    return {
      totalMinutes,
      totalPages,
      totalSessions,
      completedBooks: books.filter((book) => book.status === BookStatus.COMPLETED).length,
      mostReadGenre,
    };
  }
}


