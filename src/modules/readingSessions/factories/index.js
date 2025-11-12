import { InMemoryReadingSessionsRepository } from '../repositories/InMemoryReadingSessionsRepository.js';
import { RegisterReadingSessionService } from '../services/RegisterReadingSessionService.js';
import { ListReadingSessionsByUserService } from '../services/ListReadingSessionsByUserService.js';
import { GetReadingStatsService } from '../services/GetReadingStatsService.js';
import { RegisterReadingSessionController } from '../controllers/RegisterReadingSessionController.js';
import { ListReadingSessionsByUserController } from '../controllers/ListReadingSessionsByUserController.js';
import { GetReadingStatsController } from '../controllers/GetReadingStatsController.js';
import { usersRepository } from '../../users/factories/index.js';
import { booksRepository } from '../../books/factories/index.js';
import { goalsRepository } from '../../goals/factories/index.js';
import { badgesRepository } from '../../badges/factories/index.js';

const readingSessionsRepository = new InMemoryReadingSessionsRepository();

export function makeRegisterReadingSessionController() {
  const service = new RegisterReadingSessionService(
    readingSessionsRepository,
    usersRepository,
    booksRepository,
    goalsRepository,
    badgesRepository,
  );

  return new RegisterReadingSessionController(service);
}

export function makeListReadingSessionsByUserController() {
  const service = new ListReadingSessionsByUserService(readingSessionsRepository);
  return new ListReadingSessionsByUserController(service);
}

export function makeGetReadingStatsController() {
  const service = new GetReadingStatsService(readingSessionsRepository, booksRepository);
  return new GetReadingStatsController(service);
}

export { readingSessionsRepository };
