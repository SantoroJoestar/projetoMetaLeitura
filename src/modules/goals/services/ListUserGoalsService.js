export class ListUserGoalsService {
  constructor(goalsRepository) {
    this.goalsRepository = goalsRepository;
  }

  async execute(userId) {
    return this.goalsRepository.findByUserId(userId);
  }
}


