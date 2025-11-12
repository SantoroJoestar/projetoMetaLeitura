import { Controller } from '../../../core/interfaces/Controller.js';

export class RespondFriendRequestController extends Controller {
  constructor(respondFriendRequestService) {
    super();
    this.respondFriendRequestService = respondFriendRequestService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { requestId } = req.params;
    const { action } = req.body;

    const result = await this.respondFriendRequestService.execute({ userId, requestId, action });
    return res.status(200).json(result);
  }
}


