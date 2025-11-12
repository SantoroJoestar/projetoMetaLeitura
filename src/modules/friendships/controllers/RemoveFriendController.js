import { Controller } from '../../../core/interfaces/Controller.js';

export class RemoveFriendController extends Controller {
  constructor(removeFriendService) {
    super();
    this.removeFriendService = removeFriendService;
  }

  async handle(req, res) {
    const { friendId } = req.params;
    const result = await this.removeFriendService.execute({ userId: req.user?.id, friendId });
    return res.status(200).json(result);
  }
}


