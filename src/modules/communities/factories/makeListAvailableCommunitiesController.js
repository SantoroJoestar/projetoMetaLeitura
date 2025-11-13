import { repositories } from '../../shared/container/repositories.js';
import { ListAvailableCommunitiesService } from '../services/ListAvailableCommunitiesService.js';
import { ListAvailableCommunitiesController } from '../controllers/ListAvailableCommunitiesController.js';

export function makeListAvailableCommunitiesController() {
  const service = new ListAvailableCommunitiesService(
    repositories.communities,
    repositories.communityMembers,
  );

  return new ListAvailableCommunitiesController(service);
}


