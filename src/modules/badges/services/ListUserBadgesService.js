export class ListUserBadgesService {
  constructor(badgesRepository) {
    this.badgesRepository = badgesRepository;
  }

  async execute(userId) {
    return this.badgesRepository.findUnlockedByUser(userId);
  }
}


