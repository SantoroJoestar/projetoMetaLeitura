import { HealthCheckController } from '../controllers/HealthCheckController.js';

export function makeHealthCheckController() {
  return new HealthCheckController();
}


