import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeCreateCommunityController } from '../factories/makeCreateCommunityController.js';
import { makeListUserCommunitiesController } from '../factories/makeListUserCommunitiesController.js';
import { makeListDiscoverCommunitiesController } from '../factories/makeListDiscoverCommunitiesController.js';
import { makeJoinCommunityController } from '../factories/makeJoinCommunityController.js';
import { makeLeaveCommunityController } from '../factories/makeLeaveCommunityController.js';
import { makeListCommunityMembersController } from '../factories/makeListCommunityMembersController.js';
import { makeGetCommunityController } from '../factories/makeGetCommunityController.js';
import { makeCreateCommunityInviteController } from '../factories/makeCreateCommunityInviteController.js';
import { makeListCommunityInvitesController } from '../factories/makeListCommunityInvitesController.js';
import { makeRespondCommunityInviteController } from '../factories/makeRespondCommunityInviteController.js';
import { makeUpdateCommunityController } from '../factories/makeUpdateCommunityController.js';
import { makeRemoveCommunityMemberController } from '../factories/makeRemoveCommunityMemberController.js';
import { makeUpdateCommunityMemberRoleController } from '../factories/makeUpdateCommunityMemberRoleController.js';

const communitiesRouter = Router();

const createCommunityController = makeCreateCommunityController();
const listUserCommunitiesController = makeListUserCommunitiesController();
const listDiscoverCommunitiesController = makeListDiscoverCommunitiesController();
const joinCommunityController = makeJoinCommunityController();
const leaveCommunityController = makeLeaveCommunityController();
const listCommunityMembersController = makeListCommunityMembersController();
const getCommunityController = makeGetCommunityController();
const createCommunityInviteController = makeCreateCommunityInviteController();
const listCommunityInvitesController = makeListCommunityInvitesController();
const respondCommunityInviteController = makeRespondCommunityInviteController();
const updateCommunityController = makeUpdateCommunityController();
const removeCommunityMemberController = makeRemoveCommunityMemberController();
const updateCommunityMemberRoleController = makeUpdateCommunityMemberRoleController();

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
  '/invites',
  asyncHandler((req, res) => listCommunityInvitesController.handle(req, res)),
);

communitiesRouter.post(
  '/:communityId/invites',
  asyncHandler((req, res) => createCommunityInviteController.handle(req, res)),
);

communitiesRouter.patch(
  '/invites/:inviteId/respond',
  asyncHandler((req, res) => respondCommunityInviteController.handle(req, res)),
);

communitiesRouter.patch(
  '/:communityId',
  asyncHandler((req, res) => updateCommunityController.handle(req, res)),
);

communitiesRouter.get(
  '/:communityId/members',
  asyncHandler((req, res) => listCommunityMembersController.handle(req, res)),
);

communitiesRouter.delete(
  '/:communityId/members/:memberId',
  asyncHandler((req, res) => removeCommunityMemberController.handle(req, res)),
);

communitiesRouter.patch(
  '/:communityId/members/:memberId',
  asyncHandler((req, res) => updateCommunityMemberRoleController.handle(req, res)),
);

communitiesRouter.get(
  '/:communityId',
  asyncHandler((req, res) => getCommunityController.handle(req, res)),
);

export { communitiesRouter };

