import { repositories } from '../../shared/container/repositories.js';
import { ListPostsService } from '../services/ListPostsService.js';
import { ListPostsController } from '../controllers/ListPostsController.js';

export function makeListPostsController() {
  const service = new ListPostsService(
    repositories.posts,
    repositories.users,
    repositories.friendships,
    repositories.communities,
    repositories.communityMembers,
  );
  return new ListPostsController(service);
}


