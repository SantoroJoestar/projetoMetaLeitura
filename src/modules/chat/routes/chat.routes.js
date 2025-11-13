import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeSendMessageController } from '../factories/makeSendMessageController.js';
import { makeListMessagesController } from '../factories/makeListMessagesController.js';

const chatRouter = Router();

const sendMessageController = makeSendMessageController();
const listMessagesController = makeListMessagesController();

chatRouter.get(
  '/general',
  asyncHandler((req, res) => listMessagesController.handle(req, res)),
);

chatRouter.get(
  '/private/:friendId',
  asyncHandler((req, res) =>
    listMessagesController.handle(
      { ...req, query: { ...req.query, channelType: 'private', friendId: req.params.friendId } },
      res,
    ),
  ),
);

chatRouter.get(
  '/community/:communityId',
  asyncHandler((req, res) =>
    listMessagesController.handle(
      {
        ...req,
        query: {
          ...req.query,
          channelType: 'community',
          communityId: req.params.communityId,
        },
      },
      res,
    ),
  ),
);

chatRouter.post(
  '/general',
  asyncHandler((req, res) =>
    sendMessageController.handle(
      { ...req, body: { ...req.body, channelType: 'general' } },
      res,
    ),
  ),
);

chatRouter.post(
  '/private/:friendId',
  asyncHandler((req, res) =>
    sendMessageController.handle(
      {
        ...req,
        body: {
          ...req.body,
          channelType: 'private',
          recipientId: req.params.friendId,
        },
      },
      res,
    ),
  ),
);

chatRouter.post(
  '/community/:communityId',
  asyncHandler((req, res) =>
    sendMessageController.handle(
      {
        ...req,
        body: {
          ...req.body,
          channelType: 'community',
          communityId: req.params.communityId,
        },
      },
      res,
    ),
  ),
);

export { chatRouter };


