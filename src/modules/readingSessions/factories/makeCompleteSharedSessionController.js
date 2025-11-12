import { repositories } from '../../shared/container/repositories.js';
import { CompleteSharedSessionService } from '../services/CompleteSharedSessionService.js';
import { CompleteSharedSessionController } from '../controllers/CompleteSharedSessionController.js';
import { CreateReadingSessionService } from '../services/CreateReadingSessionService.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeCompleteSharedSessionController() {
  const createReadingSessionService = new CreateReadingSessionService(
    repositories.readingSessions,
    repositories.books,
    repositories.users,
    repositories.goals,
    makeEvaluateBadgesService(),
  );

  const service = new CompleteSharedSessionService(
    repositories.sharedSessionInvites,
    createReadingSessionService,
    repositories.books,
  );

  return new CompleteSharedSessionController(service);
}


