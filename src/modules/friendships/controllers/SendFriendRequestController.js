import { Controller } from '../../../core/interfaces/Controller.js';

export class SendFriendRequestController extends Controller {
  constructor(sendFriendRequestService) {
    super();
    this.sendFriendRequestService = sendFriendRequestService;
  }

  async handle(req, res) {
    const senderId = req.user?.id;
    const { friendId } = req.body;

    const result = await this.sendFriendRequestService.execute({ senderId, receiverId: friendId });

    return res.status(201).json(result);
  }
}


