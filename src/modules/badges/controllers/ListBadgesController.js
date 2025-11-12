import { Controller } from '../../../core/interfaces/Controller.js';

export class ListBadgesController extends Controller {
  constructor(listBadgesService) {
    super();
    this.listBadgesService = listBadgesService;
  }

  async handle(_req, res) {
    const badges = await this.listBadgesService.execute();
    return res.status(200).json(badges);
  }
}

