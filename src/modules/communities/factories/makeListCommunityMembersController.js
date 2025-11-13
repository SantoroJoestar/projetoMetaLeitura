import { repositories } from '../../shared/container/repositories.js';
import { ListCommunityMembersService } from '../services/ListCommunityMembersService.js';
import { ListCommunityMembersController } from '../controllers/ListCommunityMembersController.js';

export function makeListCommunityMembersController() {
  const service = new ListCommunityMembersService(
    repositories.communityMembers,
    repositories.communities,
    repositories.users,
  );

  return new ListCommunityMembersController(service);
}


