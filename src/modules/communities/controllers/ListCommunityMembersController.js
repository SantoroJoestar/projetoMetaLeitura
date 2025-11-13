import { Controller } from '../../../core/interfaces/Controller.js';

export class ListCommunityMembersController extends Controller {
  constructor(listCommunityMembersService) {
    super();
    this.listCommunityMembersService = listCommunityMembersService;
  }

  async handle(req, res) {
    const { communityId } = req.params;
    const requesterId = req.user?.id;
    const members = await this.listCommunityMembersService.execute({ communityId, requesterId });
    return res.status(200).json(members);
  }
}


