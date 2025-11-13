import { repositories } from '../../shared/container/repositories.js';
import { CreateCommunityService } from '../services/CreateCommunityService.js';
import { CreateCommunityController } from '../controllers/CreateCommunityController.js';

export function makeCreateCommunityController() {
  const service = new CreateCommunityService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new CreateCommunityController(service);
}

