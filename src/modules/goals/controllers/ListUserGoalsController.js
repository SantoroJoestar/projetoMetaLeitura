import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUserGoalsController extends Controller {
  constructor(listUserGoalsService) {
    super();
    this.listUserGoalsService = listUserGoalsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const goals = await this.listUserGoalsService.execute(userId);
    return res.status(200).json(goals);
  }
}


