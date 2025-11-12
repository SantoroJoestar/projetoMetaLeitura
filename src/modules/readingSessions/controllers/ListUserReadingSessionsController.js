import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUserReadingSessionsController extends Controller {
  constructor(listUserReadingSessionsService) {
    super();
    this.listUserReadingSessionsService = listUserReadingSessionsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const sessions = await this.listUserReadingSessionsService.execute(userId);
    return res.status(200).json(sessions);
  }
}


