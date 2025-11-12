import { Router } from 'express';
import { asyncHandler } from '../../../core/utils/asyncHandler.js';
import { makeGenerateRecommendationsController } from '../factories/makeGenerateRecommendationsController.js';

const recommendationsRouter = Router();
const generateRecommendationsController = makeGenerateRecommendationsController();

recommendationsRouter.get(
  '/',
  asyncHandler((req, res) => generateRecommendationsController.handle(req, res)),
);

export { recommendationsRouter };


