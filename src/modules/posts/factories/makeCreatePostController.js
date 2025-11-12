import { repositories } from '../../shared/container/repositories.js';
import { CreatePostService } from '../services/CreatePostService.js';
import { CreatePostController } from '../controllers/CreatePostController.js';

export function makeCreatePostController() {
  const service = new CreatePostService(
    repositories.posts,
    repositories.users,
    repositories.friendships,
  );
  return new CreatePostController(service);
}


