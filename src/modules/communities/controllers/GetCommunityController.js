import { Controller } from '../../../core/interfaces/Controller.js';

export class GetCommunityController extends Controller {
  constructor(getCommunityService) {
    super();
    this.getCommunityService = getCommunityService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { communityId } = req.params;

    const community = await this.getCommunityService.execute({
      communityId,
      userId,
    });

    return res.status(200).json(community);
  }
}


