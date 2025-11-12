import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateGoalController extends Controller {
  constructor(createGoalService) {
    super();
    this.createGoalService = createGoalService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { type, targetValue, startDate, endDate, metadata } = req.body;

    const goal = await this.createGoalService.execute({
      userId,
      type,
      targetValue,
      startDate,
      endDate,
      metadata,
    });

    return res.status(201).json(goal);
  }
}

