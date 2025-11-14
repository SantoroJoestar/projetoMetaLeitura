import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateUserController } from '../factories/makeCreateUserController.js';
import { makeListUsersController } from '../factories/makeListUsersController.js';
import { makeUpdateUserProfileController } from '../factories/makeUpdateUserProfileController.js';
import { makeSetUserRoleController } from '../factories/makeSetUserRoleController.js';

const usersRouter = Router();

const createUserController = makeCreateUserController();
const listUsersController = makeListUsersController();
const updateUserProfileController = makeUpdateUserProfileController();
const setUserRoleController = makeSetUserRoleController();

usersRouter.post('/', asyncHandler((req, res) => createUserController.handle(req, res)));
usersRouter.get('/', asyncHandler((req, res) => listUsersController.handle(req, res)));
usersRouter.patch('/me', asyncHandler((req, res) => updateUserProfileController.handle(req, res)));
usersRouter.patch('/:userId/role', asyncHandler((req, res) => setUserRoleController.handle(req, res)));

export { usersRouter };

