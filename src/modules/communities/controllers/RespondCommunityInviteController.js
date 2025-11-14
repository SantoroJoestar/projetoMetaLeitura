import { Controller } from '../../../core/interfaces/Controller.js';

export class RespondCommunityInviteController extends Controller {
  constructor(respondCommunityInviteService) {
    super();
    this.respondCommunityInviteService = respondCommunityInviteService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { inviteId } = req.params;
    const { action } = req.body;

    const invite = await this.respondCommunityInviteService.execute({ inviteId, userId, action });
    return res.status(200).json(invite);
  }
}
