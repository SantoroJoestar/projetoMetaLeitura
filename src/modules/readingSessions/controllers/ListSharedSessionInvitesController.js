import { Controller } from '../../../core/interfaces/Controller.js';

export class ListSharedSessionInvitesController extends Controller {
  constructor(listSharedSessionInvitesService) {
    super();
    this.listSharedSessionInvitesService = listSharedSessionInvitesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const invites = await this.listSharedSessionInvitesService.execute(userId);
    return res.status(200).json(invites);
  }
}


