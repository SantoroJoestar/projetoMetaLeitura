import { repositories } from '../../shared/container/repositories.js';
import { AddPostCommentService } from '../services/AddPostCommentService.js';
import { AddPostCommentController } from '../controllers/AddPostCommentController.js';

export function makeAddPostCommentController() {
  const service = new AddPostCommentService(
    repositories.posts,
    repositories.users,
    repositories.communityMembers,
  );

  return new AddPostCommentController(service);
}


