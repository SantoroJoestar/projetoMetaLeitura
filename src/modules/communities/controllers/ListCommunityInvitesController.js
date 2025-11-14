import { Controller } from '../../../core/interfaces/Controller.js';

export class ListCommunityInvitesController extends Controller {
  constructor(listCommunityInvitesService) {
    super();
    this.listCommunityInvitesService = listCommunityInvitesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const invites = await this.listCommunityInvitesService.execute({ userId });
    return res.status(200).json(invites);
  }
}
