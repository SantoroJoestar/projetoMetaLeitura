import { Controller } from '../../../core/interfaces/Controller.js';

export class ListDiscoverCommunitiesController extends Controller {
  constructor(listDiscoverCommunitiesService) {
    super();
    this.listDiscoverCommunitiesService = listDiscoverCommunitiesService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { search } = req.query;

    const communities = await this.listDiscoverCommunitiesService.execute({
      userId,
      search,
    });

    return res.status(200).json(communities);
  }
}


