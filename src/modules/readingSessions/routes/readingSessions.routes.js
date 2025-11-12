import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateReadingSessionController } from '../factories/makeCreateReadingSessionController.js';
import { makeListUserReadingSessionsController } from '../factories/makeListUserReadingSessionsController.js';

const readingSessionsRouter = Router();

const createReadingSessionController = makeCreateReadingSessionController();
const listUserReadingSessionsController = makeListUserReadingSessionsController();

readingSessionsRouter.post(
  '/',
  asyncHandler((req, res) => createReadingSessionController.handle(req, res)),
);

readingSessionsRouter.get('/', asyncHandler((req, res) => listUserReadingSessionsController.handle(req, res)));

export { readingSessionsRouter };

