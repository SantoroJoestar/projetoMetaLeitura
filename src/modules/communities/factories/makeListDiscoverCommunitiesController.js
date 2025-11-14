import { repositories } from '../../shared/container/repositories.js';
import { ListDiscoverCommunitiesService } from '../services/ListDiscoverCommunitiesService.js';
import { ListDiscoverCommunitiesController } from '../controllers/ListDiscoverCommunitiesController.js';

export function makeListDiscoverCommunitiesController() {
  const service = new ListDiscoverCommunitiesService(
    repositories.communities,
    repositories.communityMembers,
    repositories.communityInvites,
  );

  return new ListDiscoverCommunitiesController(service);
}


