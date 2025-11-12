import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateBadgeController } from '../factories/makeCreateBadgeController.js';
import { makeListBadgesController } from '../factories/makeListBadgesController.js';
import { makeListUserBadgesController } from '../factories/makeListUserBadgesController.js';
import { makeUnlockBadgeController } from '../factories/makeUnlockBadgeController.js';

const badgesRouter = Router();

const createBadgeController = makeCreateBadgeController();
const listBadgesController = makeListBadgesController();
const listUserBadgesController = makeListUserBadgesController();
const unlockBadgeController = makeUnlockBadgeController();

badgesRouter.post('/', asyncHandler((req, res) => createBadgeController.handle(req, res)));
badgesRouter.get('/', asyncHandler((req, res) => listBadgesController.handle(req, res)));
badgesRouter.get('/me', asyncHandler((req, res) => listUserBadgesController.handle(req, res)));
badgesRouter.post('/unlock', asyncHandler((req, res) => unlockBadgeController.handle(req, res)));

export { badgesRouter };

