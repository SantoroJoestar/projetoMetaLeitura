import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUserBadgesController extends Controller {
  constructor(listUserBadgesService) {
    super();
    this.listUserBadgesService = listUserBadgesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const badges = await this.listUserBadgesService.execute(userId);
    return res.status(200).json(badges);
  }
}

