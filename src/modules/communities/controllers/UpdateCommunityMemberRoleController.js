import { Controller } from '../../../core/interfaces/Controller.js';

export class UpdateCommunityMemberRoleController extends Controller {
  constructor(updateCommunityMemberRoleService) {
    super();
    this.updateCommunityMemberRoleService = updateCommunityMemberRoleService;
  }

  async handle(req, res) {
    const { communityId, memberId } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    const membership = await this.updateCommunityMemberRoleService.execute({
      communityId,
      memberId,
      requesterId,
      role,
    });

    return res.json(membership);
  }
}


