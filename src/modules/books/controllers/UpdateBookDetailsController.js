import { Controller } from '../../../core/interfaces/Controller.js';

export class UpdateBookDetailsController extends Controller {
  constructor(updateBookDetailsService) {
    super();
    this.updateBookDetailsService = updateBookDetailsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { bookId } = req.params;
    const { title, author, totalPages, genre, language, coverUrl } = req.body;

    const updatedBook = await this.updateBookDetailsService.execute({
      userId,
      bookId,
      payload: {
        title,
        author,
        totalPages: totalPages !== undefined ? Number(totalPages) : undefined,
        genre,
        language,
        coverUrl,
      },
    });

    return res.status(200).json(updatedBook);
  }
}


