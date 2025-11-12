import { AppError } from '../../../core/errors/AppError.js';
import { Friendship } from '../domain/Friendship.js';

export class AddFriendService {
  constructor(friendshipsRepository, usersRepository) {
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
  }

  async execute({ userId, friendId }) {
    if (userId === friendId) {
      throw new AppError('Não é possível adicionar a si mesmo.', { statusCode: 400 });
    }

    const [user, friend] = await Promise.all([
      this.usersRepository.findById(userId),
      this.usersRepository.findById(friendId),
    ]);

    if (!user || !friend) {
      throw new AppError('Usuário ou amigo não encontrado.', { statusCode: 404 });
    }

    const alreadyFriends =
      (await this.friendshipsRepository.areFriends(userId, friendId)) ||
      (await this.friendshipsRepository.areFriends(friendId, userId));

    if (alreadyFriends) {
      throw new AppError('Usuários já são amigos.', { statusCode: 409 });
    }

    const friendshipA = new Friendship({ userId, friendId });
    const friendshipB = new Friendship({ userId: friendId, friendId: userId });

    await this.friendshipsRepository.create(friendshipA);
    await this.friendshipsRepository.create(friendshipB);

    return {
      message: 'Amizade criada com sucesso.',
    };
  }
}


