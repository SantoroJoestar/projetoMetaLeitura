import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeListFriendsController } from '../factories/makeListFriendsController.js';
import { makeRemoveFriendController } from '../factories/makeRemoveFriendController.js';
import { makeGetFriendsRankingController } from '../factories/makeGetFriendsRankingController.js';
import { makeSendFriendRequestController } from '../factories/makeSendFriendRequestController.js';
import { makeListFriendRequestsController } from '../factories/makeListFriendRequestsController.js';
import { makeRespondFriendRequestController } from '../factories/makeRespondFriendRequestController.js';

const friendshipsRouter = Router();

const listFriendsController = makeListFriendsController();
const removeFriendController = makeRemoveFriendController();
const getFriendsRankingController = makeGetFriendsRankingController();
const sendFriendRequestController = makeSendFriendRequestController();
const listFriendRequestsController = makeListFriendRequestsController();
const respondFriendRequestController = makeRespondFriendRequestController();

friendshipsRouter.get('/', asyncHandler((req, res) => listFriendsController.handle(req, res)));
friendshipsRouter.delete(
  '/:friendId',
  asyncHandler((req, res) => removeFriendController.handle(req, res)),
);
friendshipsRouter.get(
  '/ranking',
  asyncHandler((req, res) => getFriendsRankingController.handle(req, res)),
);
friendshipsRouter.post(
  '/requests',
  asyncHandler((req, res) => sendFriendRequestController.handle(req, res)),
);
friendshipsRouter.get(
  '/requests',
  asyncHandler((req, res) => listFriendRequestsController.handle(req, res)),
);
friendshipsRouter.patch(
  '/requests/:requestId',
  asyncHandler((req, res) => respondFriendRequestController.handle(req, res)),
);

export { friendshipsRouter };


