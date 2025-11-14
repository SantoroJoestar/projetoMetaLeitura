import { repositories } from '../../shared/container/repositories.js';
import { CreateCommunityInviteService } from '../services/CreateCommunityInviteService.js';
import { CreateCommunityInviteController } from '../controllers/CreateCommunityInviteController.js';

export function makeCreateCommunityInviteController() {
  const service = new CreateCommunityInviteService(
    repositories.communities,
    repositories.communityMembers,
    repositories.communityInvites,
    repositories.users,
  );

  return new CreateCommunityInviteController(service);
}
