import { AppError } from '../../../core/errors/AppError.js';
import { Message, ChatChannelType } from '../domain/Message.js';

export class SendMessageService {
  constructor(messagesRepository, usersRepository, friendshipsRepository) {
    this.messagesRepository = messagesRepository;
    this.usersRepository = usersRepository;
    this.friendshipsRepository = friendshipsRepository;
  }

  async execute({ senderId, channelType, recipientId, content }) {
    const sender = await this.usersRepository.findById(senderId);

    if (!sender) {
      throw new AppError('Remetente não encontrado.', { statusCode: 404 });
    }

    if (channelType === ChatChannelType.PRIVATE) {
      if (!recipientId) {
        throw new AppError('Destinatário é obrigatório para conversas privadas.', { statusCode: 400 });
      }

      const recipient = await this.usersRepository.findById(recipientId);

      if (!recipient) {
        throw new AppError('Destinatário não encontrado.', { statusCode: 404 });
      }

      const areFriends =
        (await this.friendshipsRepository.areFriends(senderId, recipientId)) ||
        (await this.friendshipsRepository.areFriends(recipientId, senderId));

      if (!areFriends) {
        throw new AppError('Somente amigos podem conversar em privado.', { statusCode: 403 });
      }
    }

    const message = new Message({
      senderId,
      channelType,
      recipientId: channelType === ChatChannelType.PRIVATE ? recipientId : null,
      content,
    });

    return this.messagesRepository.create(message);
  }
}


