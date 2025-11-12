import { repositories } from '../../shared/container/repositories.js';
import { ListFriendRequestsService } from '../services/ListFriendRequestsService.js';
import { ListFriendRequestsController } from '../controllers/ListFriendRequestsController.js';

export function makeListFriendRequestsController() {
  const service = new ListFriendRequestsService(repositories.friendRequests, repositories.users);
  return new ListFriendRequestsController(service);
}


