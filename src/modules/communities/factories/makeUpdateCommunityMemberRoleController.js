import { repositories } from '../../shared/container/repositories.js';
import { UpdateCommunityMemberRoleService } from '../services/UpdateCommunityMemberRoleService.js';
import { UpdateCommunityMemberRoleController } from '../controllers/UpdateCommunityMemberRoleController.js';

export function makeUpdateCommunityMemberRoleController() {
  const service = new UpdateCommunityMemberRoleService(
    repositories.communities,
    repositories.communityMembers,
    repositories.users,
  );

  return new UpdateCommunityMemberRoleController(service);
}


