import { repositories } from '../../shared/container/repositories.js';
import { RemoveFriendService } from '../services/RemoveFriendService.js';
import { RemoveFriendController } from '../controllers/RemoveFriendController.js';

export function makeRemoveFriendController() {
  const service = new RemoveFriendService(repositories.friendships, repositories.users);
  return new RemoveFriendController(service);
}


