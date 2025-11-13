import { Controller } from '../../../core/interfaces/Controller.js';

export class ListBookRatingsController extends Controller {
  constructor(listBookRatingsService) {
    super();
    this.listBookRatingsService = listBookRatingsService;
  }

  async handle(req, res) {
    const { bookId } = req.params;
    const ratings = await this.listBookRatingsService.execute(bookId);
    return res.status(200).json(ratings);
  }
}


