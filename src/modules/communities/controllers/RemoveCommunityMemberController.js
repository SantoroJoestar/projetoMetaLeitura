import { Controller } from '../../../core/interfaces/Controller.js';

export class RemoveCommunityMemberController extends Controller {
  constructor(removeCommunityMemberService) {
    super();
    this.removeCommunityMemberService = removeCommunityMemberService;
  }

  async handle(req, res) {
    const { communityId, memberId } = req.params;
    const requesterId = req.user.id;

    await this.removeCommunityMemberService.execute({
      communityId,
      memberId,
      requesterId,
    });

    return res.status(204).send();
  }
}


