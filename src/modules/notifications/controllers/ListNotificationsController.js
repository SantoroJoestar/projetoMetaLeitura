import { Controller } from '../../../core/interfaces/Controller.js';

export class ListNotificationsController extends Controller {
  constructor(listNotificationsService) {
    super();
    this.listNotificationsService = listNotificationsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;

    const notifications = await this.listNotificationsService.execute({ userId, limit });

    return res.status(200).json(notifications);
  }
}


