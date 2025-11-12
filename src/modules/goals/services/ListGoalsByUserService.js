export class ListGoalsByUserService {
  constructor(goalsRepository) {
    this.goalsRepository = goalsRepository;
  }

  async execute(userId) {
    return this.goalsRepository.findAll().filter((goal) => goal.userId === userId);
  }
}


