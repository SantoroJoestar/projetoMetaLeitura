import { Controller } from '../../../core/interfaces/Controller.js';

export class ListPostsController extends Controller {
  constructor(listPostsService) {
    super();
    this.listPostsService = listPostsService;
  }

  async handle(req, res) {
    const userId = req.user?.id;
    const { scope = 'friends', limit, communityId } = req.query;

    const parsedLimit = limit ? Number(limit) : undefined;

    const posts = await this.listPostsService.execute({
      userId,
      scope,
      limit: parsedLimit,
      communityId,
    });

    return res.status(200).json(posts);
  }
}


