import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateReadingSessionController } from '../factories/makeCreateReadingSessionController.js';
import { makeListUserReadingSessionsController } from '../factories/makeListUserReadingSessionsController.js';
import { makeCreateSharedSessionInviteController } from '../factories/makeCreateSharedSessionInviteController.js';
import { makeListSharedSessionInvitesController } from '../factories/makeListSharedSessionInvitesController.js';
import { makeRespondSharedSessionInviteController } from '../factories/makeRespondSharedSessionInviteController.js';
import { makeCompleteSharedSessionController } from '../factories/makeCompleteSharedSessionController.js';

const readingSessionsRouter = Router();

const createReadingSessionController = makeCreateReadingSessionController();
const listUserReadingSessionsController = makeListUserReadingSessionsController();
const createSharedSessionInviteController = makeCreateSharedSessionInviteController();
const listSharedSessionInvitesController = makeListSharedSessionInvitesController();
const respondSharedSessionInviteController = makeRespondSharedSessionInviteController();
const completeSharedSessionController = makeCompleteSharedSessionController();

readingSessionsRouter.post(
  '/',
  asyncHandler((req, res) => createReadingSessionController.handle(req, res)),
);

readingSessionsRouter.get('/', asyncHandler((req, res) => listUserReadingSessionsController.handle(req, res)));
readingSessionsRouter.post(
  '/shared/invitations',
  asyncHandler((req, res) => createSharedSessionInviteController.handle(req, res)),
);
readingSessionsRouter.get(
  '/shared/invitations',
  asyncHandler((req, res) => listSharedSessionInvitesController.handle(req, res)),
);
readingSessionsRouter.patch(
  '/shared/invitations/:inviteId/respond',
  asyncHandler((req, res) => respondSharedSessionInviteController.handle(req, res)),
);
readingSessionsRouter.post(
  '/shared/invitations/:inviteId/complete',
  asyncHandler((req, res) => completeSharedSessionController.handle(req, res)),
);

export { readingSessionsRouter };

