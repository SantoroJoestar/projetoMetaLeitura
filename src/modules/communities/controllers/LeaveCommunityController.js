import { Controller } from '../../../core/interfaces/Controller.js';

export class LeaveCommunityController extends Controller {
  constructor(leaveCommunityService) {
    super();
    this.leaveCommunityService = leaveCommunityService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { communityId } = req.params;

    await this.leaveCommunityService.execute({ userId, communityId });
    return res.status(204).send();
  }
}

