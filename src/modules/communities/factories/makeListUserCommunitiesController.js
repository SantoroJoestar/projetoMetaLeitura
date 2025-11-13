import { repositories } from '../../shared/container/repositories.js';
import { ListUserCommunitiesService } from '../services/ListUserCommunitiesService.js';
import { ListUserCommunitiesController } from '../controllers/ListUserCommunitiesController.js';

export function makeListUserCommunitiesController() {
  const service = new ListUserCommunitiesService(
    repositories.communities,
    repositories.communityMembers,
  );

  return new ListUserCommunitiesController(service);
}

