import { AppError } from '../../../core/errors/AppError.js';

export class ListSharedSessionInvitesService {
  constructor(sharedSessionInvitesRepository, usersRepository, booksRepository) {
    this.sharedSessionInvitesRepository = sharedSessionInvitesRepository;
    this.usersRepository = usersRepository;
    this.booksRepository = booksRepository;
  }

  async execute(userId) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const invites = await this.sharedSessionInvitesRepository.findByParticipant(userId);

    const bookIds = Array.from(new Set(invites.map((invite) => invite.bookId)));
    const books = await Promise.all(bookIds.map((bookId) => this.booksRepository.findById(bookId)));
    const bookMap = new Map(books.filter(Boolean).map((book) => [book.id, book]));

    return invites.map((invite) => ({
      ...invite,
      book: bookMap.get(invite.bookId) ?? null,
    }));
  }
}


