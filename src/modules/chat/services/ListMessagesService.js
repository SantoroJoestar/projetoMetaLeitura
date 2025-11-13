import { AppError } from '../../../core/errors/AppError.js';
import { ChatChannelType } from '../domain/Message.js';

export class ListMessagesService {
  constructor(
    messagesRepository,
    usersRepository,
    friendshipsRepository,
    communitiesRepository,
    communityMembersRepository,
  ) {
    this.messagesRepository = messagesRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.communitiesRepository = communitiesRepository;
    this.communityMembersRepository = communityMembersRepository;
  }

  async execute({ userId, channelType, friendId, communityId, limit = 50 }) {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    if (channelType === ChatChannelType.GENERAL) {
      return this.messagesRepository.findByGeneralChannel({ limit });
    }

    if (channelType === ChatChannelType.PRIVATE) {
      if (!friendId) {
        throw new AppError('Informe o amigo desejado para o chat privado.', { statusCode: 400 });
      }

      const friend = await this.usersRepository.findById(friendId);

      if (!friend) {
        throw new AppError('Amigo não encontrado.', { statusCode: 404 });
      }

      const areFriends =
        (await this.friendshipsRepository.areFriends(userId, friendId)) ||
        (await this.friendshipsRepository.areFriends(friendId, userId));

      if (!areFriends) {
        throw new AppError('Somente amigos podem conversar em privado.', { statusCode: 403 });
      }

      return this.messagesRepository.findPrivateConversation(userId, friendId, { limit });
    }

    if (channelType === ChatChannelType.COMMUNITY) {
      if (!communityId) {
        throw new AppError('Informe a comunidade desejada.', { statusCode: 400 });
      }

      const community = await this.communitiesRepository.findById(communityId);

      if (!community) {
        throw new AppError('Comunidade não encontrada.', { statusCode: 404 });
      }

      const isMember = await this.communityMembersRepository.isMember(communityId, userId);

      if (!isMember) {
        throw new AppError('Apenas membros podem ver o chat desta comunidade.', {
          statusCode: 403,
        });
      }

      return this.messagesRepository.findByCommunity(communityId, { limit });
    }

    throw new AppError('Canal inválido.', { statusCode: 400 });
  }
}

