import { Router } from 'express';
import { makeRegisterUserController } from '../factories/makeRegisterUserController.js';
import { makeAuthenticateUserController } from '../factories/makeAuthenticateUserController.js';
import { makeGetProfileController } from '../factories/makeGetProfileController.js';
import { ensureAuthenticated } from '../../../core/middlewares/ensureAuthenticated.js';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';

const authRouter = Router();

const registerUserController = makeRegisterUserController();
const authenticateUserController = makeAuthenticateUserController();
const getProfileController = makeGetProfileController();

authRouter.post(
  '/register',
  asyncHandler((req, res) => registerUserController.handle(req, res)),
);

authRouter.post(
  '/login',
  asyncHandler((req, res) => authenticateUserController.handle(req, res)),
);

authRouter.get(
  '/me',
  ensureAuthenticated,
  asyncHandler((req, res) => getProfileController.handle(req, res)),
);

export { authRouter };


