import { Controller } from '../../../core/interfaces/Controller.js';

export class MarkAllNotificationsReadController extends Controller {
  constructor(markAllNotificationsReadService) {
    super();
    this.markAllNotificationsReadService = markAllNotificationsReadService;
  }

  async handle(req, res) {
    const userId = req.user?.id;

    await this.markAllNotificationsReadService.execute(userId);

    return res.status(204).send();
  }
}


