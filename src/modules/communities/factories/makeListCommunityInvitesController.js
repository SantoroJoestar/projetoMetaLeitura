import { repositories } from '../../shared/container/repositories.js';
import { ListCommunityInvitesService } from '../services/ListCommunityInvitesService.js';
import { ListCommunityInvitesController } from '../controllers/ListCommunityInvitesController.js';

export function makeListCommunityInvitesController() {
  const service = new ListCommunityInvitesService(
    repositories.communityInvites,
    repositories.communities,
  );

  return new ListCommunityInvitesController(service);
}
