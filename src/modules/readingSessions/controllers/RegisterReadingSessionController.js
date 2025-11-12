import { Controller } from '../../../core/interfaces/Controller.js';

export class RegisterReadingSessionController extends Controller {
  constructor(registerReadingSessionService) {
    super();
    this.registerReadingSessionService = registerReadingSessionService;
  }

  async handle(req, res, next) {
    try {
      const session = await this.registerReadingSessionService.execute(req.body);
      return res.status(201).json(session);
    } catch (error) {
      return next(error);
    }
  }
}


