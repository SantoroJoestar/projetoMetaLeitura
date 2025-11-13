import { repositories } from '../../shared/container/repositories.js';
import { GetCommunityService } from '../services/GetCommunityService.js';
import { GetCommunityController } from '../controllers/GetCommunityController.js';

export function makeGetCommunityController() {
  const service = new GetCommunityService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new GetCommunityController(service);
}


