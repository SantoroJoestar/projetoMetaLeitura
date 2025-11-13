import { Controller } from '../../../core/interfaces/Controller.js';

export class ListUserCommunitiesController extends Controller {
  constructor(listUserCommunitiesService) {
    super();
    this.listUserCommunitiesService = listUserCommunitiesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const communities = await this.listUserCommunitiesService.execute(userId);
    return res.status(200).json(communities);
  }
}

