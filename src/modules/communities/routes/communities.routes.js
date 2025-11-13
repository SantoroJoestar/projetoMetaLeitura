import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateCommunityController } from '../factories/makeCreateCommunityController.js';
import { makeListUserCommunitiesController } from '../factories/makeListUserCommunitiesController.js';
import { makeListDiscoverCommunitiesController } from '../factories/makeListDiscoverCommunitiesController.js';
import { makeJoinCommunityController } from '../factories/makeJoinCommunityController.js';
import { makeLeaveCommunityController } from '../factories/makeLeaveCommunityController.js';
import { makeListCommunityMembersController } from '../factories/makeListCommunityMembersController.js';
import { makeGetCommunityController } from '../factories/makeGetCommunityController.js';

const communitiesRouter = Router();

const createCommunityController = makeCreateCommunityController();
const listUserCommunitiesController = makeListUserCommunitiesController();
const listDiscoverCommunitiesController = makeListDiscoverCommunitiesController();
const joinCommunityController = makeJoinCommunityController();
const leaveCommunityController = makeLeaveCommunityController();
const listCommunityMembersController = makeListCommunityMembersController();
const getCommunityController = makeGetCommunityController();

communitiesRouter.get(
  '/',
  asyncHandler((req, res) => listDiscoverCommunitiesController.handle(req, res)),
);

communitiesRouter.get(
  '/me',
  asyncHandler((req, res) => listUserCommunitiesController.handle(req, res)),
);

communitiesRouter.post(
  '/',
  asyncHandler((req, res) => createCommunityController.handle(req, res)),
);

communitiesRouter.post(
  '/:communityId/join',
  asyncHandler((req, res) => joinCommunityController.handle(req, res)),
);

communitiesRouter.delete(
  '/:communityId/leave',
  asyncHandler((req, res) => leaveCommunityController.handle(req, res)),
);

communitiesRouter.get(
  '/:communityId/members',
  asyncHandler((req, res) => listCommunityMembersController.handle(req, res)),
);

communitiesRouter.get(
  '/:communityId',
  asyncHandler((req, res) => getCommunityController.handle(req, res)),
);

export { communitiesRouter };

