import { GenerateRecommendationsController } from '../controllers/GenerateRecommendationsController.js';
import { makeGenerateRecommendationsService } from '../services/GenerateRecommendationsService.js';

export function makeGenerateRecommendationsController() {
  const service = makeGenerateRecommendationsService();
  return new GenerateRecommendationsController(service);
}


