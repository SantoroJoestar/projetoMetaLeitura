import { AppError } from '../../../core/errors/AppError.js';

export class ListFriendRequestsService {
  constructor(friendRequestsRepository, usersRepository) {
    this.friendRequestsRepository = friendRequestsRepository;
    this.usersRepository = usersRepository;
  }

  async execute(userId) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const [incoming, outgoing] = await Promise.all([
      this.friendRequestsRepository.findIncomingByUserId(userId),
      this.friendRequestsRepository.findOutgoingByUserId(userId),
    ]);

    return { incoming, outgoing };
  }
}


