import { Controller } from '../../../core/interfaces/Controller.js';

export class GetReadingStatsController extends Controller {
  constructor(getReadingStatsService) {
    super();
    this.getReadingStatsService = getReadingStatsService;
  }

  async handle(req, res, next) {
    try {
      const stats = await this.getReadingStatsService.execute(req.params.userId);
      return res.status(200).json(stats);
    } catch (error) {
      return next(error);
    }
  }
}


