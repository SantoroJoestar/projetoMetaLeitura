import { Controller } from '../../../core/interfaces/Controller.js';

export class ListFriendRequestsController extends Controller {
  constructor(listFriendRequestsService) {
    super();
    this.listFriendRequestsService = listFriendRequestsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const requests = await this.listFriendRequestsService.execute(userId);
    return res.status(200).json(requests);
  }
}


