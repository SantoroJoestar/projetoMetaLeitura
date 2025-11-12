import { Controller } from '../../../core/interfaces/Controller.js';

export class CreateBookController extends Controller {
  constructor(createBookService) {
    super();
    this.createBookService = createBookService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { title, author, totalPages, genre, language, coverUrl } = req.body;

    const book = await this.createBookService.execute({
      userId,
      title,
      author,
      totalPages,
      genre,
      language,
      coverUrl,
    });

    return res.status(201).json(book);
  }
}

