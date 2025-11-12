import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateUserController } from '../factories/makeCreateUserController.js';
import { makeListUsersController } from '../factories/makeListUsersController.js';

const usersRouter = Router();

const createUserController = makeCreateUserController();
const listUsersController = makeListUsersController();

usersRouter.post('/', asyncHandler((req, res) => createUserController.handle(req, res)));
usersRouter.get('/', asyncHandler((req, res) => listUsersController.handle(req, res)));

export { usersRouter };

