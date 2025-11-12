import { Controller } from '../../../core/interfaces/Controller.js';

export class RegisterGoalProgressController extends Controller {
  constructor(registerGoalProgressService) {
    super();
    this.registerGoalProgressService = registerGoalProgressService;
  }

  async handle(req, res, next) {
    try {
      const goal = await this.registerGoalProgressService.execute({
        goalId: req.params.goalId,
        value: Number(req.body.value),
      });

      return res.status(200).json(goal);
    } catch (error) {
      return next(error);
    }
  }
}


