import { Controller } from '../../../core/interfaces/Controller.js';
import { makeGenerateRecommendationsService } from '../services/GenerateRecommendationsService.js';

export class GenerateRecommendationsController extends Controller {
  constructor(generateRecommendationsService = makeGenerateRecommendationsService()) {
    super();
    this.generateRecommendationsService = generateRecommendationsService;
  }

  async handle(req, res) {
    const { mood } = req.query;

    const response = await this.generateRecommendationsService.execute({
      userId: req.user?.id,
      mood,
    });

    return res.status(200).json(response);
  }
}


