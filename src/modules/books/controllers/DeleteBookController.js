import { Controller } from '../../../core/interfaces/Controller.js';

export class DeleteBookController extends Controller {
  constructor(deleteBookService) {
    super();
    this.deleteBookService = deleteBookService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { bookId } = req.params;

    await this.deleteBookService.execute({ userId, bookId });

    return res.status(204).send();
  }
}


