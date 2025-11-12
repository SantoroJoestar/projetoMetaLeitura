import { AppError } from '../../../core/errors/AppError.js';
import { createId } from '../../../core/utils/idGenerator.js';
import { FriendRequest, FriendRequestStatus } from '../domain/FriendRequest.js';
import { Friendship } from '../domain/Friendship.js';
import { NotificationType } from '../../notifications/domain/Notification.js';
import { makeCreateNotificationService } from '../../notifications/factories/makeCreateNotificationService.js';

export class RespondFriendRequestService {
  constructor(friendRequestsRepository, friendshipsRepository, usersRepository, evaluateBadgesService) {
    this.friendRequestsRepository = friendRequestsRepository;
    this.friendshipsRepository = friendshipsRepository;
    this.usersRepository = usersRepository;
    this.evaluateBadgesService = evaluateBadgesService;
    this.createNotificationService = makeCreateNotificationService();
  }

  async execute({ userId, requestId, action }) {
    const requestData = await this.friendRequestsRepository.findById(requestId);

    if (!requestData || requestData.status !== FriendRequestStatus.PENDING) {
      throw new AppError('Convite de amizade não encontrado ou já respondido.', { statusCode: 404 });
    }

    if (requestData.receiverId !== userId) {
      throw new AppError('Você não tem permissão para responder este convite.', { statusCode: 403 });
    }

    const request = new FriendRequest(requestData);

    if (action === 'accept') {
      request.accept();
      await this.friendRequestsRepository.updateStatus(request.id, request.status);

      const alreadyFriends =
        (await this.friendshipsRepository.areFriends(request.senderId, request.receiverId)) ||
        (await this.friendshipsRepository.areFriends(request.receiverId, request.senderId));

      if (!alreadyFriends) {
        const friendshipA = new Friendship({
          id: createId(),
          userId: request.senderId,
          friendId: request.receiverId,
        });

        const friendshipB = new Friendship({
          id: createId(),
          userId: request.receiverId,
          friendId: request.senderId,
        });

        await this.friendshipsRepository.create(friendshipA);
        await this.friendshipsRepository.create(friendshipB);
      }

      if (this.evaluateBadgesService) {
        await this.evaluateBadgesService.execute(request.senderId);
        await this.evaluateBadgesService.execute(request.receiverId);
      }

      const sender = await this.usersRepository.findById(request.senderId);
      const receiver = await this.usersRepository.findById(request.receiverId);

      if (sender && receiver) {
        await this.createNotificationService.execute({
          userId: request.senderId,
          type: NotificationType.FRIEND_REQUEST_ACCEPTED,
          title: 'Convite aceito',
          message: `${receiver.name} aceitou seu convite de amizade!`,
          metadata: {
            receiverId: request.receiverId,
          },
        });
      }

      return { status: FriendRequestStatus.ACCEPTED };
    }

    if (action === 'decline') {
      request.decline();
      await this.friendRequestsRepository.updateStatus(request.id, request.status);
      return { status: FriendRequestStatus.DECLINED };
    }

    throw new AppError('Ação inválida.', { statusCode: 400 });
  }
}


