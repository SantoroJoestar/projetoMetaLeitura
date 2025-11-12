import { Controller } from '../../../core/interfaces/Controller.js';

export class ListGoalsByUserController extends Controller {
  constructor(listGoalsByUserService) {
    super();
    this.listGoalsByUserService = listGoalsByUserService;
  }

  async handle(req, res, next) {
    try {
      const goals = await this.listGoalsByUserService.execute(req.params.userId);
      return res.status(200).json(goals);
    } catch (error) {
      return next(error);
    }
  }
}


