import { Controller } from '../../../core/interfaces/Controller.js';

export class ListAvailableCommunitiesController extends Controller {
  constructor(listAvailableCommunitiesService) {
    super();
    this.listAvailableCommunitiesService = listAvailableCommunitiesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { search } = req.query;

    const communities = await this.listAvailableCommunitiesService.execute({
      userId,
      search,
    });

    return res.status(200).json(communities);
  }
}


