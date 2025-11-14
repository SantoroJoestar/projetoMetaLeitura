import { repositories } from '../../shared/container/repositories.js';
import { UpdateCommunityService } from '../services/UpdateCommunityService.js';
import { UpdateCommunityController } from '../controllers/UpdateCommunityController.js';

export function makeUpdateCommunityController() {
  const service = new UpdateCommunityService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new UpdateCommunityController(service);
}


