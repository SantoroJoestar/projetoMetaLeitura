export class ListReadingSessionsByUserService {
  constructor(readingSessionsRepository) {
    this.readingSessionsRepository = readingSessionsRepository;
  }

  async execute(userId) {
    return this.readingSessionsRepository.findByUserId(userId);
  }
}


