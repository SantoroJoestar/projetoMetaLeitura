import { Controller } from '../../../core/interfaces/Controller.js';

export class RespondSharedSessionInviteController extends Controller {
  constructor(respondSharedSessionInviteService) {
    super();
    this.respondSharedSessionInviteService = respondSharedSessionInviteService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { inviteId } = req.params;
    const { action } = req.body;

    const invite = await this.respondSharedSessionInviteService.execute({
      userId,
      inviteId,
      action,
    });

    return res.status(200).json(invite);
  }
}


