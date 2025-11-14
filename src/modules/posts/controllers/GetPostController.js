import { Controller } from '../../../core/interfaces/Controller.js';

export class GetPostController extends Controller {
  constructor(getPostService) {
    super();
    this.getPostService = getPostService;
  }

  async handle(req, res) {
    const { postId } = req.params;
    const requesterId = req.user?.id;

    const post = await this.getPostService.execute({
      postId,
      requesterId,
    });

    return res.status(200).json(post);
  }
}


