import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreatePostController } from '../factories/makeCreatePostController.js';
import { makeListPostsController } from '../factories/makeListPostsController.js';
import { makeTogglePostLikeController } from '../factories/makeTogglePostLikeController.js';
import { makeAddPostCommentController } from '../factories/makeAddPostCommentController.js';
import { makeRemovePostCommentController } from '../factories/makeRemovePostCommentController.js';
import { makeDeletePostController } from '../factories/makeDeletePostController.js';
import { makeGetPostController } from '../factories/makeGetPostController.js';

const postsRouter = Router();

const createPostController = makeCreatePostController();
const listPostsController = makeListPostsController();
const togglePostLikeController = makeTogglePostLikeController();
const addPostCommentController = makeAddPostCommentController();
const removePostCommentController = makeRemovePostCommentController();
const deletePostController = makeDeletePostController();
const getPostController = makeGetPostController();

postsRouter.post(
  '/',
  asyncHandler((req, res) => createPostController.handle(req, res)),
);

postsRouter.get(
  '/',
  asyncHandler((req, res) => listPostsController.handle(req, res)),
);

postsRouter.get(
  '/:postId',
  asyncHandler((req, res) => getPostController.handle(req, res)),
);

postsRouter.post(
  '/:postId/like',
  asyncHandler((req, res) => togglePostLikeController.handle(req, res)),
);

postsRouter.post(
  '/:postId/comments',
  asyncHandler((req, res) => addPostCommentController.handle(req, res)),
);

postsRouter.delete(
  '/:postId/comments/:commentId',
  asyncHandler((req, res) => removePostCommentController.handle(req, res)),
);

postsRouter.delete(
  '/:postId',
  asyncHandler((req, res) => deletePostController.handle(req, res)),
);

export { postsRouter };


