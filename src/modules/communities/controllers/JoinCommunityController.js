import { Controller } from '../../../core/interfaces/Controller.js';

export class JoinCommunityController extends Controller {
  constructor(joinCommunityService) {
    super();
    this.joinCommunityService = joinCommunityService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { communityId } = req.params;

    await this.joinCommunityService.execute({ userId, communityId });
    return res.status(204).send();
  }
}

