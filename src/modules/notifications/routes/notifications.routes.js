import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeListNotificationsController } from '../factories/makeListNotificationsController.js';
import { makeMarkNotificationReadController } from '../factories/makeMarkNotificationReadController.js';
import { makeMarkAllNotificationsReadController } from '../factories/makeMarkAllNotificationsReadController.js';

const notificationsRouter = Router();

const listNotificationsController = makeListNotificationsController();
const markNotificationReadController = makeMarkNotificationReadController();
const markAllNotificationsReadController = makeMarkAllNotificationsReadController();

notificationsRouter.get(
  '/',
  asyncHandler((req, res) => listNotificationsController.handle(req, res)),
);

notificationsRouter.patch(
  '/:notificationId/read',
  asyncHandler((req, res) => markNotificationReadController.handle(req, res)),
);

notificationsRouter.post(
  '/read-all',
  asyncHandler((req, res) => markAllNotificationsReadController.handle(req, res)),
);

export { notificationsRouter };


