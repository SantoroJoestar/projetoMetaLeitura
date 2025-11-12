import { repositories } from '../../shared/container/repositories.js';
import { GetFriendsRankingService } from '../services/GetFriendsRankingService.js';
import { GetFriendsRankingController } from '../controllers/GetFriendsRankingController.js';

export function makeGetFriendsRankingController() {
  const service = new GetFriendsRankingService(
    repositories.friendships,
    repositories.users,
    repositories.readingSessions,
  );

  return new GetFriendsRankingController(service);
}


