export class ListUsersService {
  constructor(usersRepository) {
    this.usersRepository = usersRepository;
  }

  async execute() {
    const users = await this.usersRepository.findAll();

    return users.map((user) => {
      const sanitized = { ...user };
      delete sanitized.passwordHash;
      return sanitized;
    });
  }
}

