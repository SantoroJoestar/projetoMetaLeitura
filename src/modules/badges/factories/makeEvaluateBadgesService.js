import { repositories } from '../../shared/container/repositories.js';
import { EvaluateBadgesService } from '../services/EvaluateBadgesService.js';

export function makeEvaluateBadgesService() {
  return new EvaluateBadgesService({
    badgesRepository: repositories.badges,
    readingSessionsRepository: repositories.readingSessions,
    booksRepository: repositories.books,
    goalsRepository: repositories.goals,
    friendshipsRepository: repositories.friendships,
  });
}


