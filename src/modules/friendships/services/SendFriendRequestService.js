import { AppError } from '../../../core/errors/AppError.js';
import { FriendRequest, FriendRequestStatus } from '../domain/FriendRequest.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class SendFriendRequestService {
  constructor(friendRequestsRepository, friendshipsRepository, usersRepository) {
    this.friendRequestsRepository = friendRequestsRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ senderId, receiverId }) {
    if (senderId === receiverId) {
      throw new AppError('Não é possível enviar convite para si mesmo.', { statusCode: 400 });
    }

    const [sender, receiver] = await Promise.all([
      this.usersRepository.findById(senderId),
      this.usersRepository.findById(receiverId),
    ]);

    if (!sender || !receiver) {
      throw new AppError('Usuário não encontrado.', { statusCode: 404 });
    }

    const alreadyFriends =
      (await this.friendshipsRepository.areFriends(senderId, receiverId)) ||
      (await this.friendshipsRepository.areFriends(receiverId, senderId));

    if (alreadyFriends) {
      throw new AppError('Vocês já são amigos.', { statusCode: 409 });
    }

    const existingOutgoing = await this.friendRequestsRepository.findPendingBetween(senderId, receiverId);

    if (existingOutgoing) {
      throw new AppError('Convite pendente já enviado.', { statusCode: 409 });
    }

    const existingIncoming = await this.friendRequestsRepository.findPendingBetween(receiverId, senderId);

    if (existingIncoming) {
      return {
        status: 'already_requested',
        requestId: existingIncoming.id,
      };
    }

    const request = new FriendRequest({ senderId, receiverId });
    const created = await this.friendRequestsRepository.create(request);

    await this.createNotificationService.execute({
      userId: receiverId,
      type: NotificationType.FRIEND_REQUEST,
      title: 'Novo convite de amizade',
      message: `${sender.name} enviou um convite para conectar.`,
      metadata: {
        senderId,
        requestId: created.id,
      },
    });

    return {
      status: FriendRequestStatus.PENDING,
      request: created,
    };
  }
}


