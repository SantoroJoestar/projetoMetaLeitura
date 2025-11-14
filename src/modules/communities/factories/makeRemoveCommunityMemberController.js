import { repositories } from '../../shared/container/repositories.js';
import { RemoveCommunityMemberService } from '../services/RemoveCommunityMemberService.js';
import { RemoveCommunityMemberController } from '../controllers/RemoveCommunityMemberController.js';

export function makeRemoveCommunityMemberController() {
  const service = new RemoveCommunityMemberService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new RemoveCommunityMemberController(service);
}


