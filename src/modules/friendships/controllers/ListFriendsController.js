import { Controller } from '../../../core/interfaces/Controller.js';

export class ListFriendsController extends Controller {
  constructor(listFriendsService) {
    super();
    this.listFriendsService = listFriendsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const friends = await this.listFriendsService.execute(userId);
    return res.status(200).json(friends);
  }
}


