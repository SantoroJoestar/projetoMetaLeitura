import { repositories } from '../../shared/container/repositories.js';
import { SendFriendRequestService } from '../services/SendFriendRequestService.js';
import { SendFriendRequestController } from '../controllers/SendFriendRequestController.js';

export function makeSendFriendRequestController() {
  const service = new SendFriendRequestService(
    repositories.friendRequests,
    repositories.friendships,
    repositories.users,
  );
  return new SendFriendRequestController(service);
}


