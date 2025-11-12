import { repositories } from '../../shared/container/repositories.js';
import { AddFriendService } from '../services/AddFriendService.js';
import { AddFriendController } from '../controllers/AddFriendController.js';

export function makeAddFriendController() {
  const service = new AddFriendService(repositories.friendships, repositories.users);
  return new AddFriendController(service);
}


