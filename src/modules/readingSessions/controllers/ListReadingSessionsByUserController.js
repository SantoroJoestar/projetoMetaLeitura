import { Controller } from '../../../core/interfaces/Controller.js';

export class ListReadingSessionsByUserController extends Controller {
  constructor(listReadingSessionsByUserService) {
    super();
    this.listReadingSessionsByUserService = listReadingSessionsByUserService;
  }

  async handle(req, res, next) {
    try {
      const sessions = await this.listReadingSessionsByUserService.execute(req.params.userId);
      return res.status(200).json(sessions);
    } catch (error) {
      return next(error);
    }
  }
}


