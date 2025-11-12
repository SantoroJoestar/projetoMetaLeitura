import { repositories } from '../../shared/container/repositories.js';
import { CreateReadingSessionService } from '../services/CreateReadingSessionService.js';
import { CreateReadingSessionController } from '../controllers/CreateReadingSessionController.js';
import { makeEvaluateBadgesService } from '../../badges/factories/makeEvaluateBadgesService.js';

export function makeCreateReadingSessionController() {
  const service = new CreateReadingSessionService(
    repositories.readingSessions,
    repositories.books,
    repositories.users,
    repositories.goals,
    makeEvaluateBadgesService(),
  );

  return new CreateReadingSessionController(service);
}


