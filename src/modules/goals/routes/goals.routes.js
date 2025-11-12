import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateGoalController } from '../factories/makeCreateGoalController.js';
import { makeListUserGoalsController } from '../factories/makeListUserGoalsController.js';

const goalsRouter = Router();

const createGoalController = makeCreateGoalController();
const listUserGoalsController = makeListUserGoalsController();

goalsRouter.post('/', asyncHandler((req, res) => createGoalController.handle(req, res)));
goalsRouter.get('/', asyncHandler((req, res) => listUserGoalsController.handle(req, res)));

export { goalsRouter };

