import { repositories } from '../../shared/container/repositories.js';
import { GetPostService } from '../services/GetPostService.js';
import { GetPostController } from '../controllers/GetPostController.js';

export function makeGetPostController() {
  const service = new GetPostService(
    repositories.posts,
    repositories.users,
    repositories.communities,
    repositories.communityMembers,
    repositories.friendships,
  );

  return new GetPostController(service);
}


