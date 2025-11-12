import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreatePostController } from '../factories/makeCreatePostController.js';
import { makeListPostsController } from '../factories/makeListPostsController.js';

const postsRouter = Router();

const createPostController = makeCreatePostController();
const listPostsController = makeListPostsController();

postsRouter.post(
  '/',
  asyncHandler((req, res) => createPostController.handle(req, res)),
);

postsRouter.get(
  '/',
  asyncHandler((req, res) => listPostsController.handle(req, res)),
);

export { postsRouter };


