import { repositories } from '../../shared/container/repositories.js';
import { RemovePostCommentService } from '../services/RemovePostCommentService.js';
import { RemovePostCommentController } from '../controllers/RemovePostCommentController.js';

export function makeRemovePostCommentController() {
  const service = new RemovePostCommentService(
    repositories.posts,
    repositories.users,
    repositories.communities,
    repositories.communityMembers,
  );

  return new RemovePostCommentController(service);
}


