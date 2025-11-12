import { Controller } from '../../../core/interfaces/Controller.js';

export class SearchExternalBooksController extends Controller {
  constructor(searchExternalBooksService) {
    super();
    this.searchExternalBooksService = searchExternalBooksService;
  }

  async handle(req, res) {
    const { q } = req.query;
    const results = await this.searchExternalBooksService.execute({ query: q });
    return res.status(200).json({ results });
  }
}


