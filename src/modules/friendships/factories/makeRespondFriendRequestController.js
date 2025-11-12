import { repositories } from '../../shared/container/repositories.js';
import { RespondFriendRequestService } from '../services/RespondFriendRequestService.js';
import { RespondFriendRequestController } from '../controllers/RespondFriendRequestController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeRespondFriendRequestController() {
  const service = new RespondFriendRequestService(
    repositories.friendRequests,
    repositories.friendships,
    repositories.users,
    makeEvaluateBadgesService(),
  );
  return new RespondFriendRequestController(service);
}


