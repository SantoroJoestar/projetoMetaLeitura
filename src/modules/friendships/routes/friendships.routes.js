import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeAddFriendController } from '../factories/makeAddFriendController.js';
import { makeListFriendsController } from '../factories/makeListFriendsController.js';
import { makeRemoveFriendController } from '../factories/makeRemoveFriendController.js';
import { makeGetFriendsRankingController } from '../factories/makeGetFriendsRankingController.js';

const friendshipsRouter = Router();

const addFriendController = makeAddFriendController();
const listFriendsController = makeListFriendsController();
const removeFriendController = makeRemoveFriendController();
const getFriendsRankingController = makeGetFriendsRankingController();

friendshipsRouter.post('/', asyncHandler((req, res) => addFriendController.handle(req, res)));
friendshipsRouter.get('/', asyncHandler((req, res) => listFriendsController.handle(req, res)));
friendshipsRouter.delete(
  '/:friendId',
  asyncHandler((req, res) => removeFriendController.handle(req, res)),
);
friendshipsRouter.get(
  '/ranking',
  asyncHandler((req, res) => getFriendsRankingController.handle(req, res)),
);

export { friendshipsRouter };


