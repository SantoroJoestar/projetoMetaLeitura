export class ListBookRatingsService {
  constructor(bookRatingsRepository, usersRepository) {
    this.bookRatingsRepository = bookRatingsRepository;
    this.usersRepository = usersRepository;
  }

  async execute(bookId) {
    const ratings = await this.bookRatingsRepository.findByBookId(bookId);

    if (!ratings.length) {
      return [];
    }

    const userIds = ratings.map((rating) => rating.userId);
    const users = await this.usersRepository.findManyByIds(userIds);
    const usersMap = new Map(users.map((user) => [user.id, user]));

    return ratings.map((rating) => ({
      ...rating,
      user: usersMap.get(rating.userId) ?? null,
    }));
  }
}


