import { repositories } from '../../shared/container/repositories.js';
import { DeletePostService } from '../services/DeletePostService.js';
import { DeletePostController } from '../controllers/DeletePostController.js';

export function makeDeletePostController() {
  const service = new DeletePostService(
    repositories.posts,
    repositories.users,
    repositories.communityMembers,
  );

  return new DeletePostController(service);
}


