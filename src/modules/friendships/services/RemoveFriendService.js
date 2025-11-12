import { AppError } from '../../../core/errors/AppError.js';

export class RemoveFriendService {
  constructor(friendshipsRepository, usersRepository) {
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, friendId }) {
    const [user, friend] = await Promise.all([
      this.usersRepository.findById(userId),
      this.usersRepository.findById(friendId),
    ]);

    if (!user || !friend) {
      throw new AppError('Usuário ou amigo não encontrado.', { statusCode: 404 });
    }

    const removed = await this.friendshipsRepository.removeFriendship(userId, friendId);

    if (!removed) {
      throw new AppError('Amizade não encontrada.', { statusCode: 404 });
    }

    return { message: 'Amizade removida com sucesso.' };
  }
}


