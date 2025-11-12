import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUserBooksController extends Controller {
  constructor(listUserBooksService) {
    super();
    this.listUserBooksService = listUserBooksService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const books = await this.listUserBooksService.execute(userId);
    return res.status(200).json(books);
  }
}


