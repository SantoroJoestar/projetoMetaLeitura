import { repositories } from '../../shared/container/repositories.js';
import { TogglePostLikeService } from '../services/TogglePostLikeService.js';
import { TogglePostLikeController } from '../controllers/TogglePostLikeController.js';

export function makeTogglePostLikeController() {
  const service = new TogglePostLikeService(
    repositories.posts,
    repositories.users,
    repositories.communityMembers,
  );

  return new TogglePostLikeController(service);
}


