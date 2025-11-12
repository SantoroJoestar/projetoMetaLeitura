import { repositories } from '../../shared/container/repositories.js';
import { ListFriendsService } from '../services/ListFriendsService.js';
import { ListFriendsController } from '../controllers/ListFriendsController.js';

export function makeListFriendsController() {
  const service = new ListFriendsService(repositories.friendships, repositories.users);
  return new ListFriendsController(service);
}


