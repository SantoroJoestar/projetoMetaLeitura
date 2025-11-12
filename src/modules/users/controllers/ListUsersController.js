import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUsersController extends Controller {
  constructor(listUsersService) {
    super();
    this.listUsersService = listUsersService;
  }

  async handle(_req, res) {
    const users = await this.listUsersService.execute();
    return res.status(200).json(users);
  }
}

