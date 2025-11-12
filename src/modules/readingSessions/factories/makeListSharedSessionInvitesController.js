import { repositories } from '../../shared/container/repositories.js';
import { ListSharedSessionInvitesService } from '../services/ListSharedSessionInvitesService.js';
import { ListSharedSessionInvitesController } from '../controllers/ListSharedSessionInvitesController.js';

export function makeListSharedSessionInvitesController() {
  const service = new ListSharedSessionInvitesService(
    repositories.sharedSessionInvites,
    repositories.users,
    repositories.books,
  );
  return new ListSharedSessionInvitesController(service);
}


