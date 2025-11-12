import { Controller } from '../../../core/interfaces/Controller.js';

export class AddFriendController extends Controller {
  constructor(addFriendService) {
    super();
    this.addFriendService = addFriendService;
  }

  async handle(req, res) {
    const { friendId } = req.body;
    const result = await this.addFriendService.execute({ userId: req.user?.id, friendId });
    return res.status(201).json(result);
  }
}

