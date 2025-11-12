import { Controller } from '../../../core/interfaces/Controller.js';

export class ListBooksByUserController extends Controller {
  constructor(listBooksByUserService) {
    super();
    this.listBooksByUserService = listBooksByUserService;
  }

  async handle(req, res, next) {
    try {
      const books = await this.listBooksByUserService.execute(req.params.userId);
      return res.status(200).json(books);
    } catch (error) {
      return next(error);
    }
  }
}


