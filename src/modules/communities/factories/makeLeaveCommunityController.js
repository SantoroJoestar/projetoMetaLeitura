import { repositories } from '../../shared/container/repositories.js';
import { LeaveCommunityService } from '../services/LeaveCommunityService.js';
import { LeaveCommunityController } from '../controllers/LeaveCommunityController.js';

export function makeLeaveCommunityController() {
  const service = new LeaveCommunityService(
    repositories.communities,
    repositories.communityMembers,
  );

  return new LeaveCommunityController(service);
}

