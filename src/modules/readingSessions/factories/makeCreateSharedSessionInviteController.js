import { repositories } from '../../shared/container/repositories.js';
import { CreateSharedSessionInviteService } from '../services/CreateSharedSessionInviteService.js';
import { CreateSharedSessionInviteController } from '../controllers/CreateSharedSessionInviteController.js';

export function makeCreateSharedSessionInviteController() {
  const service = new CreateSharedSessionInviteService(
    repositories.sharedSessionInvites,
    repositories.users,
    repositories.friendships,
    repositories.books,
  );
  return new CreateSharedSessionInviteController(service);
}


