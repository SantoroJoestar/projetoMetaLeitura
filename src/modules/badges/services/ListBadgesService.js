export class ListBadgesService {
  constructor(badgesRepository) {
    this.badgesRepository = badgesRepository;
  }

  async execute() {
    return this.badgesRepository.findAll();
  }
}


