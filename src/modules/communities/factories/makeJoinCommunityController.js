import { repositories } from '../../shared/container/repositories.js';
import { JoinCommunityService } from '../services/JoinCommunityService.js';
import { JoinCommunityController } from '../controllers/JoinCommunityController.js';

export function makeJoinCommunityController() {
  const service = new JoinCommunityService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new JoinCommunityController(service);
}

