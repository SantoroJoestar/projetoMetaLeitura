import { Router } from 'express';
import { makeHealthCheckController } from '../factories/makeHealthCheckController.js';

const healthRouter = Router();
const controller = makeHealthCheckController();

healthRouter.get('/', (req, res) => controller.handle(req, res));

export { healthRouter };


