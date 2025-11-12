export class ListBooksByUserService {
  constructor(booksRepository) {
    this.booksRepository = booksRepository;
  }

  async execute(userId) {
    return this.booksRepository.findByUserId(userId);
  }
}


