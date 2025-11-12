import { Controller } from '../../../core/interfaces/Controller.js';

export class HealthCheckController extends Controller {
  handle(_req, res) {
    const uptime = process.uptime();

    return res.status(200).json({
      status: 'ok',
      uptime,
      timestamp: new Date().toISOString(),
    });
  }
}


