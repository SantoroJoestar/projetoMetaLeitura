import { repositories } from '../../shared/container/repositories.js';
import { RespondCommunityInviteService } from '../services/RespondCommunityInviteService.js';
import { RespondCommunityInviteController } from '../controllers/RespondCommunityInviteController.js';

export function makeRespondCommunityInviteController() {
  const service = new RespondCommunityInviteService(
    repositories.communityInvites,
    repositories.communities,
    repositories.communityMembers,
  );

  return new RespondCommunityInviteController(service);
}
