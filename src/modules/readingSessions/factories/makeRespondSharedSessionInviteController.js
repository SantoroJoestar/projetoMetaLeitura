import { repositories } from '../../shared/container/repositories.js';
import { RespondSharedSessionInviteService } from '../services/RespondSharedSessionInviteService.js';
import { RespondSharedSessionInviteController } from '../controllers/RespondSharedSessionInviteController.js';

export function makeRespondSharedSessionInviteController() {
  const service = new RespondSharedSessionInviteService(
    repositories.sharedSessionInvites,
    repositories.users,
    repositories.books,
  );
  return new RespondSharedSessionInviteController(service);
}


