import { Controller } from '../../../core/interfaces/Controller.js';

export class UpdateBookProgressController extends Controller {
  constructor(updateBookProgressService) {
    super();
    this.updateBookProgressService = updateBookProgressService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { bookId } = req.params;
    const { page } = req.body;

    const updatedBook = await this.updateBookProgressService.execute({
      userId,
      bookId,
      page,
    });

    return res.status(200).json(updatedBook);
  }
}

