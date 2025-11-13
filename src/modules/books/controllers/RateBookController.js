import { Controller } from '../../../core/interfaces/Controller.js';

export class RateBookController extends Controller {
  constructor(rateBookService) {
    super();
    this.rateBookService = rateBookService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { bookId } = req.params;
    const { rating, review } = req.body;

    const result = await this.rateBookService.execute({
      userId,
      bookId,
      rating,
      review,
    });

    return res.status(200).json(result);
  }
}


