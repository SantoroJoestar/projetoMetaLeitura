import { Controller } from '../../../core/interfaces/Controller.js';

export class MarkNotificationReadController extends Controller {
  constructor(markNotificationReadService) {
    super();
    this.markNotificationReadService = markNotificationReadService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { notificationId } = req.params;
    const { read = true } = req.body ?? {};

    const notification = await this.markNotificationReadService.execute({
      userId,
      notificationId,
      read: Boolean(read),
    });

    return res.status(200).json(notification);
  }
}


